import React from 'react'
import dots from '@/assets/icons/more_horiz.svg';

const UpcomingVideosOverview: React.FC = () => {

    const videos = [
        {
            video_title: 'Grow Your Channel in 2025',
            publish_date: 'Mar 30',
            production_status: 'Editing',
            video_type: 'Tutorial',
            assigned_to: 'Alex Johnson',
        },
        {
            video_title: 'Reacting to Viral Trends',
            publish_date: 'Apr 2',
            production_status: 'Scripted',
            video_type: 'Reaction',
            assigned_to: 'Jamie Lee',
        },
        {
            video_title: 'Winning Shorts Strategies',
            publish_date: 'Apr 5',
            production_status: 'Recorded',
            video_type: 'Educational',
            assigned_to: 'Mia Torres',
        },
        {
            video_title: 'Analyzing Top YouTubers',
            publish_date: 'Apr 7',
            production_status: 'Scripted',
            video_type: 'Commentary',
            assigned_to: 'Leo Bennett',
        },
        {
            video_title: 'AI Tools Every Creator Needs',
            publish_date: 'Apr 10',
            production_status: 'Planning',
            video_type: 'Review',
            assigned_to: 'Cameron Williamson',
        },
    ];

    return (
        <div className='bg-white inter h-full w-full max-w-full p-6 rounded-3xl'>
            <div className='flex items-center justify-between mb-4'>
                <h2 className=' text-sm inter-semibold'>Upcoming Videos Overview</h2>
                <img src={dots} alt="dots" />
            </div>

            <table className='w-full text-sm border-separate border-spacing-y-4'>
                <thead>
                    <tr className='text-left  text-gray-500/70'>
                        <th className='inter-semibold'>Video Title</th>
                        <th className='inter-semibold'>Publish Date</th>
                        <th className='inter-semibold max-xl:hidden'>Production Status</th>
                        <th className='inter-semibold  max-xl:hidden'>Video Type</th>
                        <th className='inter-semibold  max-xl:hidden'>Assigned To</th>
                    </tr>
                </thead>
                <tbody>
                    {videos.map((video, index) => (
                        <tr key={index} className='max-sm:text-[12px] rounded-xl'>
                            <td className=' '>{video.video_title}</td>
                            <td className=' '>{video.publish_date}</td>
                            <td className=' max-xl:hidden'>{video.production_status}</td>
                            <td className=' max-xl:hidden'>{video.video_type}</td>
                            <td className=' max-xl:hidden'>{video.assigned_to}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}


export default UpcomingVideosOverview