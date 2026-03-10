import React from 'react';

interface props{
    callback: () => void;
    text: string
}

const GoogleButton: React.FC<props> = ({callback, text}) => {

    return (
        <div
            onClick={callback}
            className="relative w-full bg-[#f5f5f5] border border-gray-300/20 rounded-full py-3.5 cursor-pointer hover:bg-gray-200 transition flex items-center justify-center"
        >
            <div className="absolute left-2 bg-white rounded-full p-1">
                <img
                    src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                    alt="Google"
                    className="w-5 h-5"
                />
            </div>
            <span className="text-sm max-sm:text-[12px] text-gray-700 font-medium">{text}</span>
        </div>
    );
};

export default GoogleButton;