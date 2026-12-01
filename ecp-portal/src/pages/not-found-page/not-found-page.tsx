import './not-fount-page.scss';
import { Utils } from "ecp-utils-lib";

const NotFound = () => {
    return (
        <div className="notfound-container">
            <div className="notfound-content">
                <h1 className="notfound-title">{Utils.translate('portal.notFound.title')}</h1>
                <h2 className="notfound-subtitle">{Utils.translate('portal.notFound.subtitle')}</h2>
                <p className="notfound-message">{Utils.translate('portal.notFound.message')}</p>
                <a href="/" className="notfound-home">{Utils.translate('portal.notFound.goHome')}</a>
            </div>
        </div>
    );
};

export default NotFound;
