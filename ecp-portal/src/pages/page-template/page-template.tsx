import './page-template.scss';
import { useLocation, useSearchParams } from 'react-router-dom';
import Router from "../../routes/router";
import Header from "../header/header";
import { useEffect, useState } from 'react';
import { logoutUserAction } from '../../slices/ecp-logout-slice';
import { getRemainingTime, initSessionTimer, resetTimer } from '../../utils/sessionManager';
import { useDispatch } from "ecp-store/AppProvider";
import SessionTimoutModal from './modal/session-timout-modal';
import api from "ecp-store/api";

const PageTemplate = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const dispatch = useDispatch();
    //timer state
    const [timers,setTimers]=useState(getRemainingTime());
    //alert popup state
    const [showSessionAlert,setShowSessionAlert]=useState<boolean>(false);

     useEffect(() => {
       const onTimeout = () => {
         // clear auth
         dispatch(logoutUserAction());
         localStorage.clear();
       };

       initSessionTimer(() => setShowSessionAlert(true), onTimeout);
       const handler = () => {
         resetTimer();
       };
       window.addEventListener("SESSION_ACTIVITY_EVENT", handler);

       return () => {
         window.removeEventListener("SESSION_ACTIVITY_EVENT", handler);
       };
     }, []);
          
      useEffect(() => {
        const intervalId = setInterval(() => {
          setTimers(getRemainingTime());
        }, 1000);

        return () => {
          clearInterval(intervalId);
        };
      }, []);
    const mints = Math.floor(Math.ceil(timers / 1000) / 60);
    const sec = Math.ceil(timers / 1000) % 60;

    const handleContinue = async () => {
        await api.get("/auth/me");
        resetTimer();
        setShowSessionAlert(false);
    };

    useEffect(() => {
        const lang = searchParams.get("lang"); // e.g. ?lang=en
        if (lang) {
            // Example: store it or set i18n language
            localStorage.setItem("languageCode", lang);
            // i18n.changeLanguage(lang);
        }
    }, [searchParams]);
    return (
        <>
            {
            (location.pathname !== '/' && location.pathname !== '/login') &&
            <>
            <Header />
            <SessionTimoutModal isOpen={showSessionAlert} timer={`${mints.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`} handleContinue={handleContinue}/>
            </>
            }
            {
            (location.pathname == '/' || location.pathname == '/login') &&
            <Router />
            }
            
        </>
    )
}

export default PageTemplate;