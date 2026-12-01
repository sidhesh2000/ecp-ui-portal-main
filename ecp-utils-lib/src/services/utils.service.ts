import en from "../constants/language/en";
import fr from "../constants/language/fr";
import es from "../constants/language/es";
import hi from "../constants/language/hi";

const Utils = {
    translate: (labelKey: string) => {
        let languageCode = localStorage.getItem('languageCode') || 'en';
        let translations: any;
        switch (languageCode) {
            case 'en':
                translations = en;
                break;
            case 'fr':
                translations = fr;
                break;
            case 'es':
                translations = es;
                break;
            case 'hi':
                translations = hi;
                break;
            default:
                translations = en;
                break;
        }

        // Handle dot notation for nested objects (e.g., "breadcrumb.compute")
        if (labelKey.includes('.')) {
            const keys = labelKey.split('.');
            let result = translations;
            for (const key of keys) {
                result = result?.[key];
                if (result === undefined) break;
            }
            return result || labelKey; // Return original key if not found
        }

        return translations[labelKey] || labelKey; // Return original key if not found
    },
    constants: {
        pageSize: [10, 20, 50, 100],
        perPageRecords: 10,
    }
}

export default Utils;