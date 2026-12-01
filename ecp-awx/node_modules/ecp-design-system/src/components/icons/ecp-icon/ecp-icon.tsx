import './ecp-icon.scss'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useEffect, useState } from 'react';

interface IconProps {
    iconName: string;
}

const ECPIcon = ({ iconName }: IconProps) => {
    const [packageModule, handlePackageModule] = useState({});

    const getFontPackage = async () => {
        const packageModule = await import('@fortawesome/free-solid-svg-icons');
        handlePackageModule(packageModule);
    }

    useEffect(() => {
        getFontPackage();
    }, [packageModule]);

    return <FontAwesomeIcon icon={(packageModule as any)?.[`fa${iconName.charAt(0).toUpperCase() + iconName.slice(1)}`]} />
}

export default ECPIcon;
