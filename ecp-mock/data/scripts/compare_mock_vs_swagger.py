#!/usr/bin/env python3
"""
Consolidated comparison tool: compare mocked APIs CSV with swagger paths.

Produces:
- mock_vs_swagger_report.txt    (human readable summary)

Runs tolerant swagger extraction (handles partial swagger dumps) and normalizes
parameter formats so `{param}` and `:param` are treated equivalently.
"""

import csv
import json
import os
import re
from collections import defaultdict


def normalize_endpoint(endpoint):
    """Normalize endpoints to canonical {param} style and clean slashes."""
    if not endpoint:
        return endpoint
    # Replace express-style :param with {param}
    endpoint = re.sub(r':([a-zA-Z_][a-zA-Z0-9_]*)', r'{\1}', endpoint)
    # Replace swagger-style {param} with {param} (no-op but keeps consistent)
    endpoint = re.sub(r'\{\s*([^}]+?)\s*\}', r'{\1}', endpoint)
    # Collapse multiple slashes
    endpoint = re.sub(r'//+', '/', endpoint)
    # Trim trailing slash (except root)
    if endpoint.endswith('/') and len(endpoint) > 1:
        endpoint = endpoint[:-1]
    # Ensure leading slash
    if not endpoint.startswith('/'):
        endpoint = '/' + endpoint
    return endpoint


def read_mocked_apis(mock_file_path):
    """Read mocked-apis-list.csv and return set of METHOD + endpoint."""
    apis = []
    with open(mock_file_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            method = (row.get('Method') or '').strip().upper()
            endpoint = (row.get('Endpoint') or '').strip()
            module = (row.get('Module') or '').strip()
            if not method or not endpoint:
                continue
            norm = normalize_endpoint(endpoint)
            apis.append({'module': module, 'method': method, 'endpoint': norm})
    return apis


def extract_swagger_paths(swagger_path):
    """Extract (method, path) pairs from swagger file robustly."""
    endpoints = set()
    paths_only = set()
    try:
        with open(swagger_path, 'r', encoding='utf-8') as f:
            content = f.read()

        try:
            swagger_json = json.loads(content)
            paths = swagger_json.get('paths', {})
            for path, methods in paths.items():
                for method in methods.keys():
                    if method.upper() in ['GET', 'POST', 'PUT', 'DELETE', 'PATCH']:
                        norm = normalize_endpoint(path)
                        endpoints.add(f"{method.upper()} {norm}")
            if endpoints:
                return endpoints, set()
        except Exception:
            # fallback to tolerant extraction
            pass

        # Regex-based tolerant extraction: find path keys and nearby methods
        path_key_regex = re.compile(r'"(/[^"\\\n]+)"\s*:\s*\{')
        for m in path_key_regex.finditer(content):
            path = m.group(1).replace('\\/', '/')
            start = m.end()
            snippet = content[start:start+2000]
            methods_found = set(re.findall(r'"(get|post|put|delete|patch)"\s*:', snippet, flags=re.IGNORECASE))
            for method in methods_found:
                norm = normalize_endpoint(path)
                endpoints.add(f"{method.upper()} {norm}")

        if not endpoints:
            # try to collect quoted paths as paths-only fallback
            for p in set(re.findall(r'"(/[^"\\\n]+)"', content)):
                clean = p.replace('\\/', '/')
                if '/' in clean and len(clean) > 1:
                    paths_only.add(normalize_endpoint(clean))

        return endpoints, paths_only

    except FileNotFoundError:
        print(f"Swagger file not found: {swagger_path}")
        return set(), set()


def write_csv(path, rows, headers):
    with open(path, 'w', encoding='utf-8', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(headers)
        for r in rows:
            writer.writerow(r)


def main():
    repo_scripts = os.path.dirname(__file__)
    repo_root = os.path.abspath(os.path.join(repo_scripts, '..', '..'))

    mock_csv = os.path.join(repo_root, 'mocked-apis-list.csv')
    swagger_json = os.path.join(repo_root, 'python-api-swagger.json')

    print('Reading mocked APIs from:', mock_csv)
    mocked = read_mocked_apis(mock_csv)
    mock_set = set(f"{a['method']} {a['endpoint']}" for a in mocked)

    print('Extracting swagger endpoints from:', swagger_json)
    swagger_set, swagger_paths_only = extract_swagger_paths(swagger_json)

    # If swagger returned only paths without methods, assume GET for comparison
    if not swagger_set and swagger_paths_only:
        swagger_set = set(f"GET {p}" for p in swagger_paths_only)

    # Compute diffs
    swagger_only = sorted(swagger_set - mock_set)
    mock_only = sorted(mock_set - swagger_set)
    matches = sorted(mock_set & swagger_set)

    out_dir = repo_scripts
    # Only write the consolidated text report (no CSVs)
    report_txt = os.path.join(out_dir, 'mock_vs_swagger_report.txt')

    with open(report_txt, 'w', encoding='utf-8') as f:
        f.write('Mock vs Swagger Comparison Report\n')
        f.write('=================================\n\n')
        f.write(f'Mocked APIs: {len(mock_set)}\n')
        f.write(f'Swagger endpoints: {len(swagger_set)}\n')
        f.write(f'Matches: {len(matches)}\n')
        f.write(f'Swagger-only (missing in mock): {len(swagger_only)}\n')
        f.write(f'Mock-only (not present in swagger): {len(mock_only)}\n\n')

        if swagger_only:
            f.write('--- Swagger-only endpoints (missing in mock) ---\n')
            for s in swagger_only:
                f.write(f'{s}\n')
            f.write('\n')

        if mock_only:
            f.write('--- Mock-only endpoints (not in swagger) ---\n')
            for s in mock_only[:200]:
                f.write(f'{s}\n')
            f.write('\n')

        f.write('Recommendations:\n')
        f.write('- Add swagger-only endpoints to mocked-apis-list.csv if they should be mocked.\n')
        f.write('- Remove or document mock-only endpoints if they are internal.\n')

    print('Report written:')
    print(' -', report_txt)


if __name__ == '__main__':
    main()
