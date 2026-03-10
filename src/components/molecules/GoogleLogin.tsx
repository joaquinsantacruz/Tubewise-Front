import React from 'react';
import { google_redirect_login } from '../../services/google.service';
import GoogleButton from '../atoms/GoogleButton';


const GoogleLogin: React.FC = () => {

    const oAuth = async () => {
        try {
             await google_redirect_login(); 
        } catch (error) {
            console.error('Error al obtener la URL de Google:', error);
        }
    };

    return (
        <GoogleButton callback={oAuth} text='Continue with Google' />
    );
};

export default GoogleLogin;