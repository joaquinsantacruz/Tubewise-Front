import React from 'react'
import Status from '../atoms/Status'
import dots from '@/assets/icons/more_horiz.svg';
const tasks = [
    {
        task: 'Review thumbnail for “Top 10 Flags”',
        priority: 'High',
        dueDate: 'Mar 28',
        status: 3,
    },
    {
        task: 'Review thumbnail for “Boost Fast”',
        priority: 'High',
        dueDate: 'Mar 28',
        status: 3,
    },
    {
        task: 'Update title for “AI Tools Review”',
        priority: 'Medium',
        dueDate: 'Mar 29',
        status: 2,
    },
    {
        task: 'Fix subtitles for “YouTube Hacks”',
        priority: 'High',
        dueDate: 'Mar 28',
        status: 3,
    },
    {
        task: 'Optimize SEO for “Viral Shorts”',
        priority: 'High',
        dueDate: 'Mar 30',
        status: 1,
    },
]

const UrgentsTasks: React.FC = () => {
    return (
        <div className='bg-white inter h-full w-full max-[1120px]:max-w-full max-w-[66.1%] p-6 rounded-3xl'>
            <div className='flex items-center justify-between mb-4'>
                <h2 className=' text-sm inter-semibold'>Urgent Tasks Overview</h2>
                <img src={dots} alt="dots" />
            </div>

            <table className='w-full text-sm border-separate border-spacing-y-4'>
                <thead>
                    <tr className='text-left  text-gray-500/70'>
                        <th className='inter-semibold'>Task</th>
                        <th className='inter-semibold max-xl:hidden'>Priority</th>
                        <th className='inter-semibold max-xl:hidden'>Due Date</th>
                        <th className='inter-semibold'>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {tasks.map((task, index) => (
                        <tr key={index} className='max-sm:text-[12px] rounded-xl'>
                            <td className=' rounded-l-xl'>{task.task}</td>
                            <td className=' max-xl:hidden'>{task.priority}</td>
                            <td className=' max-xl:hidden'>{task.dueDate}</td>
                            <td className=' rounded-r-xl'>
                                <Status status={task.status} />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default UrgentsTasks
