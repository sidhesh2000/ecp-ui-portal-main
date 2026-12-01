const currentImports = {};
      const exportSet = new Set(['Module', '__esModule', 'default', '_export_sfc']);
      let moduleMap = {
"./app":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './app');
      return __federation_import('./__federation_expose_App-IqqVeDtg.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./app-tab-controller-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './app-tab-controller-slice');
      return __federation_import('./__federation_expose_App-tab-controller-slice-CRj_DW55.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./db-instance-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './db-instance-slice');
      return __federation_import('./__federation_expose_Db-instance-slice-D8grl3fG.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./db-instance-details-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './db-instance-details-slice');
      return __federation_import('./__federation_expose_Db-instance-details-slice-DBL15FRq.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./db-config-group-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './db-config-group-slice');
      return __federation_import('./__federation_expose_Db-config-group-slice-oCSPDn7M.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./dbConfigGroupDetailSlice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './dbConfigGroupDetailSlice');
      return __federation_import('./__federation_expose_DbConfigGroupDetailSlice-CBjuy3WK.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./db-backup-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './db-backup-slice');
      return __federation_import('./__federation_expose_Db-backup-slice-BSGRnC9E.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./db-dashboard-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './db-dashboard-slice');
      return __federation_import('./__federation_expose_Db-dashboard-slice-BNVrbo_J.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./config-group-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './config-group-slice');
      return __federation_import('./__federation_expose_Config-group-slice-I0bVMy2Y.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./data-store-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './data-store-slice');
      return __federation_import('./__federation_expose_Data-store-slice-CKBCoski.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./backup-strategies-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './backup-strategies-slice');
      return __federation_import('./__federation_expose_Backup-strategies-slice-CD3BtSdo.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},
"./Iframe-token-slice":()=>{
      dynamicLoadingCss(["style-BWzmUUks.css"], false, './Iframe-token-slice');
      return __federation_import('./__federation_expose_Iframe-token-slice-BYgwOKoe.js').then(module =>Object.keys(module).every(item => exportSet.has(item)) ? () => module.default : () => module)},};
      const seen = {};
      const dynamicLoadingCss = (cssFilePaths, dontAppendStylesToHead, exposeItemName) => {
        const metaUrl = import.meta.url;
        if (typeof metaUrl === 'undefined') {
          console.warn('The remote style takes effect only when the build.target option in the vite.config.ts file is higher than that of "es2020".');
          return;
        }

        const curUrl = metaUrl.substring(0, metaUrl.lastIndexOf('remoteEntry.js'));
        const base = '/';
        'assets';

        cssFilePaths.forEach(cssPath => {
         let href = '';
         const baseUrl = base || curUrl;
         if (baseUrl) {
           const trimmer = {
             trailing: (path) => (path.endsWith('/') ? path.slice(0, -1) : path),
             leading: (path) => (path.startsWith('/') ? path.slice(1) : path)
           };
           const isAbsoluteUrl = (url) => url.startsWith('http') || url.startsWith('//');

           const cleanBaseUrl = trimmer.trailing(baseUrl);
           const cleanCssPath = trimmer.leading(cssPath);
           const cleanCurUrl = trimmer.trailing(curUrl);

           if (isAbsoluteUrl(baseUrl)) {
             href = [cleanBaseUrl, cleanCssPath].filter(Boolean).join('/');
           } else {
            if (cleanCurUrl.includes(cleanBaseUrl)) {
              href = [cleanCurUrl, cleanCssPath].filter(Boolean).join('/');
            } else {
              href = [cleanCurUrl + cleanBaseUrl, cleanCssPath].filter(Boolean).join('/');
            }
           }
         } else {
           href = cssPath;
         }
         
          if (dontAppendStylesToHead) {
            const key = 'css__ecp-database__' + exposeItemName;
            window[key] = window[key] || [];
            window[key].push(href);
            return;
          }

          if (href in seen) return;
          seen[href] = true;

          const element = document.createElement('link');
          element.rel = 'stylesheet';
          element.href = href;
          document.head.appendChild(element);
        });
      };
      async function __federation_import(name) {
        currentImports[name] ??= import(name);
        return currentImports[name]
      }      const get =(module) => {
        if(!moduleMap[module]) throw new Error('Can not find remote module ' + module)
        return moduleMap[module]();
      };
      const init =(shareScope) => {
        globalThis.__federation_shared__= globalThis.__federation_shared__|| {};
        Object.entries(shareScope).forEach(([key, value]) => {
          for (const [versionKey, versionValue] of Object.entries(value)) {
            const scope = versionValue.scope || 'default';
            globalThis.__federation_shared__[scope] = globalThis.__federation_shared__[scope] || {};
            const shared= globalThis.__federation_shared__[scope];
            (shared[key] = shared[key]||{})[versionKey] = versionValue;
          }
        });
      };

export { dynamicLoadingCss, get, init };
