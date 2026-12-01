#!/usr/bin/env python3
"""
Script to compare BFF API list with mocked APIs list and find missing endpoints.
"""

import csv
import re
from collections import defaultdict

def normalize_endpoint(endpoint):
    """
    Normalize endpoint by converting path parameters to a standard format.
    Converts both :param and {param} to {param} format for comparison.
    """
    # Convert :param to {param}
    normalized = re.sub(r':([a-zA-Z_][a-zA-Z0-9_]*)', r'{\1}', endpoint)
    return normalized

def read_bff_apis(file_path):
    """Read and parse BFF API list CSV file."""
    apis = []
    with open(file_path, 'r', encoding='utf-8-sig') as f:  # Handle BOM
        reader = csv.DictReader(f)
        for row in reader:
            if row['Module'] and row['Method'] and row['Endpoint']:  # Skip empty rows
                apis.append({
                    'Module': row['Module'].strip(),
                    'Method': row['Method'].strip().upper(),
                    'Endpoint': normalize_endpoint(row['Endpoint'].strip()),
                    'Description': row['Description'].strip(),
                    'API Completed': row['API Completed'].strip(),
                    'UI Completed': row['UI Completed'].strip()
                })
    return apis

def read_mocked_apis(file_path):
    """Read and parse mocked APIs list CSV file."""
    apis = []
    with open(file_path, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row['Module'] and row['Method'] and row['Endpoint']:  # Skip empty rows
                apis.append({
                    'S.No.': row['S.No.'].strip(),
                    'Module': row['Module'].strip(),
                    'Method': row['Method'].strip().upper(),
                    'Endpoint': normalize_endpoint(row['Endpoint'].strip()),
                    'Description': row['Description'].strip()
                })
    return apis

def create_api_key(api):
    """Create a unique key for API comparison: Module + Method + Endpoint."""
    return f"{api['Module']}|{api['Method']}|{api['Endpoint']}"

def find_missing_apis():
    """Main function to find missing APIs in mock server."""
    
    # Read both CSV files
    bff_file = "../normalized-bff-api-list.csv"
    mock_file = "../../mocked-apis-list.csv"
    
    print("Reading BFF API list...")
    bff_apis = read_bff_apis(bff_file)
    print(f"Found {len(bff_apis)} APIs in BFF list")
    
    print("\nReading mocked APIs list...")
    mock_apis = read_mocked_apis(mock_file)
    print(f"Found {len(mock_apis)} APIs in mock list")
    
    # Create sets of API keys for comparison
    bff_keys = {create_api_key(api): api for api in bff_apis}
    mock_keys = {create_api_key(api) for api in mock_apis}
    
    # Find missing APIs
    missing_keys = set(bff_keys.keys()) - mock_keys
    missing_apis = [bff_keys[key] for key in missing_keys]
    
    print(f"\n=== ANALYSIS RESULTS ===")
    print(f"Total APIs in BFF list: {len(bff_apis)}")
    print(f"Total APIs in mock list: {len(mock_apis)}")
    print(f"Missing APIs in mock: {len(missing_apis)}")
    
    if missing_apis:
        print(f"\n=== MISSING APIS (need to be added to mock server) ===")
        
        # Group by module for better organization
        by_module = defaultdict(list)
        for api in missing_apis:
            by_module[api['Module']].append(api)
        
        # Write detailed results to file
        with open('missing_apis_report.txt', 'w', encoding='utf-8') as f:
            f.write("=== MISSING APIS REPORT ===\n\n")
            f.write(f"Total APIs in BFF list: {len(bff_apis)}\n")
            f.write(f"Total APIs in mock list: {len(mock_apis)}\n") 
            f.write(f"Missing APIs in mock: {len(missing_apis)}\n\n")
            
            for module in sorted(by_module.keys()):
                f.write(f"--- {module} Module ---\n")
                for api in by_module[module]:
                    f.write(f"  {api['Method']} {api['Endpoint']} - {api['Description']}\n")
                f.write("\n")
        
        # Write CSV for easy import
        with open('missing_apis.csv', 'w', encoding='utf-8', newline='') as f:
            writer = csv.writer(f)
            writer.writerow(['Module', 'Method', 'Endpoint', 'Description'])
            for api in missing_apis:
                writer.writerow([api['Module'], api['Method'], api['Endpoint'], api['Description']])
        
        print(f"\n=== SUMMARY BY MODULE ===")
        for module in sorted(by_module.keys()):
            count = len(by_module[module])
            print(f"{module}: {count} missing APIs")
            for api in by_module[module]:
                print(f"  {api['Method']} {api['Endpoint']}")
        
        print(f"\n✅ Results saved to:")
        print(f"  - missing_apis_report.txt (detailed report)")
        print(f"  - missing_apis.csv (CSV format for import)")
        
        # Show first few missing APIs as preview
        print(f"\n=== PREVIEW (first 10 missing APIs) ===")
        for i, api in enumerate(missing_apis[:10]):
            print(f"{i+1:2d}. {api['Module']:12} {api['Method']:6} {api['Endpoint']}")
            print(f"     {api['Description']}")
        
        if len(missing_apis) > 10:
            print(f"    ... and {len(missing_apis) - 10} more (see files for complete list)")
    
    else:
        print("\n✅ All BFF APIs are already mocked!")

if __name__ == "__main__":
    find_missing_apis()