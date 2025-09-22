import React, { useState } from 'react'
import { Paperclip, Send } from 'lucide-react';

const mockData = [
    { id: 1, title: 'Template 1', description: 'Description for template 1' },
    { id: 2, title: 'Template 2', description: 'Description for template 2' },
    { id: 3, title: 'Template 3', description: 'Description for template 3' },
    { id: 4, title: 'Template 4', description: 'Description for template 4' },
    { id: 5, title: 'Template 5', description: 'Description for template 5' },
    { id: 6, title: 'Template 6', description: 'Description for template 6' },
    { id: 7, title: 'Template 7', description: 'Description for template 7' },
    { id: 8, title: 'Template 8', description: 'Description for template 8' },
    { id: 9, title: 'Template 9', description: 'Description for template 9' },
    { id: 10, title: 'Template 10', description: 'Description for template 10' },
    { id: 11, title: 'Template 11', description: 'Description for template 11' },

]

const LayoutGridTemplate = () => {
    const [activeButton, setActiveButton] = useState<string>('all');

    const handleClick = (buttonName: string) => {
        setActiveButton(buttonName);
    };
    return (
        <div className='flex flex-row h-[240px] '>
            <div className='btn flex flex-col w-[70px]'>
                <button className={`flex items-center justify-center p-2 cursor-pointer hover:bg-gray-200 ${activeButton === 'all' ? 'bg-gray-200 text-black' : 'bg-transparent text-[#6a7282]'}`} 
                    onClick={() => handleClick('all')}
                >
                    <h1 className='text-sm font-medium'>
                        All
                    </h1>
                </button>
                <button 
                    className={`flex items-center justify-center p-2 cursor-pointer hover:bg-gray-200 ${activeButton === 'text' ? 'bg-gray-200 text-black' : 'bg-transparent'}`} 
                    onClick={() => handleClick('text')}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 20 20"><path fill={activeButton === 'text' ? '#00000' : '#6a7282'} d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 10.5a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5a.75.75 0 0 1-.75-.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Z" /></svg>
                </button>
                {/* <button 
                    className={`flex items-center justify-center p-2 cursor-pointer ${activeButton === 'image' ? 'bg-gray-200 text-black' : 'bg-transparent text-gray-500'}`} 
                    onClick={() => handleClick('image')}
                >
                    <Paperclip className="" size={18} />
                </button> */}
                <button 
                    className={`flex items-center justify-center p-2 cursor-pointer hover:bg-gray-200 ${activeButton === 'image' ? 'bg-gray-200 text-black' : 'bg-transparent'}`} 
                    onClick={() => handleClick('image')}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 32 32"><path fill={activeButton === 'image' ? '#00000' : '#6a7282'} d="M3 7a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7Zm4-2a2 2 0 0 0-2 2v14a2 2 0 0 0 .077.552l7.32-6.914c.9-.85 2.306-.85 3.205 0l7.32 6.914A2 2 0 0 0 23 21V7a2 2 0 0 0-2-2H7Zm0 18h14c.166 0 .328-.02.482-.058l-7.253-6.85a.333.333 0 0 0-.458 0l-7.253 6.85c.155.038.316.058.482.058Zm11.5-11a1.5 1.5 0 1 0 0-3a1.5 1.5 0 0 0 0 3Zm-8 16.5a3.998 3.998 0 0 1-3.465-2H21a5.5 5.5 0 0 0 5.5-5.5V7.035c1.196.692 2 1.984 2 3.465V21a7.5 7.5 0 0 1-7.5 7.5H10.5Z" /></svg>
                </button>
                <button 
                    className={`flex items-center justify-center p-2 cursor-pointer hover:bg-gray-200 ${activeButton === 'textandimage' ? 'bg-gray-200 text-black' : 'bg-transparent'}`} 
                    onClick={() => handleClick('textandimage')}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"><path fill={activeButton === 'textandimage' ? '#00000' : '#6a7282'} d="M1 3a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3Zm2.5 1a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1h-6Zm0 3a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1h-6Zm.5 5h1.5v6.75c0 .208.036.408.103.594l5.823-5.701a2.25 2.25 0 0 1 3.02-.116l.128.116l5.822 5.702c.067-.186.104-.386.104-.595V7.25a1.75 1.75 0 0 0-1.75-1.75H13V4h5.75A3.25 3.25 0 0 1 22 7.25v11.5A3.25 3.25 0 0 1 18.75 22H7.25A3.25 3.25 0 0 1 4 18.75V12Zm15.33 8.401l-5.805-5.686a.75.75 0 0 0-.966-.071l-.084.07l-5.807 5.687c.182.064.378.099.582.099h11.5c.203 0 .399-.035.58-.099ZM16.253 7.5a2.252 2.252 0 1 1 0 4.504a2.252 2.252 0 0 1 0-4.504Zm0 1.5a.752.752 0 1 0 0 1.504a.752.752 0 0 0 0-1.504Z" /></svg>
                </button>
            </div>
            <hr className='border border-gray-200 h-auto' />
            <div className='template p-2 w-full'>
                <div className='filter flex gap-2'>
                    <div className="flex items-center w-[200px] rounded-sm bg-white pl-2 outline-1 -outline-offset-1 outline-gray-300 has-[input:focus-within]:outline-2 has-[input:focus-within]:-outline-offset-2 has-[input:focus-within]:outline-black">
                        <div className="shrink-0 text-base text-gray-500 select-none sm:text-sm/6">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 21 21" fill="#000000"><g fill="none" fillRule="evenodd" stroke="#000000" strokeLinecap="round" strokeLinejoin="round"><circle cx="8.5" cy="8.5" r="5" /><path d="M17.571 17.5L12 12" /></g></svg>
                        </div>
                        <input id="price" type="text" name="price" placeholder="Search..." className="block min-w-0 grow py-1.5 pr-3 pl-1 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none sm:text-sm/6" />

                    </div>
                    <div className="flex items-center w-[160px] rounded-sm bg-white pl-2 outline-1 -outline-offset-1 outline-gray-300 has-[input:focus-within]:outline-2 has-[input:focus-within]:-outline-offset-2 has-[input:focus-within]:outline-black">
                        <div className="shrink-0 text-base text-gray-500 select-none sm:text-sm/6">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"><path fill="none" stroke="#000000" strokeLinecap="round" strokeWidth="2" d="M3 6h18M6 12h12m-9 6h6" /></svg>
                        </div>
                        <select name="cars" id="cars" className="block min-w-0 grow py-1.5 pr-3 pl-1 text-sm text-gray-900  focus:outline-none sm:text-sm/6">
                            <option value="volvo">All Topic</option>
                        </select>

                    </div>


                </div>
                <div className='grid grid-cols-3 md:grid-cols-6 lg:grid-cols-8 gap-2 mt-2 h-[180px] overflow-y-auto'>
                    {
                        mockData.map(item => (
                            <div key={item.id} className='flex flex-col pt-2 px-1 pb-1 border border-gray-200 rounded-md w-[148px] h-[132px] relative cursor-pointer'>
                                <div className='flex items-center justify-between gap-1'>
                                    <span className='text-xs font-medium text-gray-900 truncate'>{item.title}</span>
                                    <button
                                        className={`
                                        p-2 bg-black rounded-full flex items-center justify-center hover:bg-black/5 cursor-pointer transition-colors`}
                                        aria-label="Send message"
                                    >
                                        <Send className="text-white" size={16} />
                                    </button>
                                </div>
                                <div className='bg-gray-100 p-[5px] rounded-md mt-1 w-full flex items-center justify-center'>
                                    {/* เพิ่มคลาส 'h-[80px]' และ 'overflow-hidden' เพื่อจำกัดความสูงและซ่อนส่วนที่เกิน */}
                                    <p className='text-sm h-[72px] overflow-hidden'>
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))
                    }
                    
                    
                    
                    {/* <div className='flex items-center justify-center p-2 border border-gray-200 rounded-md'>
                    <span className='text-sm text-gray-500'>Item 2</span>
                </div>
                <div className='flex items-center justify-center p-2 border border-gray-200 rounded-md'>
                    <span className='text-sm text-gray-500'>Item 3</span>
                </div>
                <div className='flex items-center justify-center p-2 border border-gray-200 rounded-md'>
                    <span className='text-sm text-gray-500'>Item 4</span>
                </div> */}
                </div>
            </div>
        </div>
    )
}

export default LayoutGridTemplate