import React from 'react';
import ChannelPlaceholder from '@/assets/channel_p.jpg';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface WorkspaceInfo {
    name: string;
    logo?: string;
}

const EntryDashboard: React.FC<WorkspaceInfo> = ({ name = 'YouTube Channel', logo = 'placeholder.png' }) => {
    return (
        <div className="flex w-full items-center inter justify-between bg-[#FA280F] p-3 py-4 transition">
            <div className="flex items-center gap-4">
                <img
                    src={logo || ChannelPlaceholder}
                    alt={`${name} logo`}
                    className="w-12 h-12 rounded-full object-cover"
                />
                <p className=" text-base inter-semibold text-white">{name}</p>
            </div>

            <Link
                to="/dashboard"
                className="flex items-center gap-1 text-sm text-white hover:underline font-medium"
            >
                Go to workspace
                <ArrowRight size={16} />
            </Link>
        </div>
    );
};

export default EntryDashboard;
