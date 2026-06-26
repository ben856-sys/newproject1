import React from 'react'

export const SelectDaysOptions = [
    {
        id: 1,
        title: 'Weekend',
        desc: 'A quick short trip',
        icon: '🗓️',
        days: '2 Days'
    },
    {
        id: 2,
        title: 'Short Trip',
        desc: 'Enough time for top spots',
        icon: '🌤️',
        days: '3 to 4 Days'
    },
    {
        id: 3,
        title: 'One Week',
        desc: 'Relaxed exploring pace',
        icon: '🏖️',
        days: '5 to 7 Days'
    },
    {
        id: 4,
        title: 'Long Trip',
        desc: 'A deeper travel experience',
        icon: '🧳',
        days: '8+ Days'
    },
]

function SelectDaysUi({onSelectedOption}:any) {
  return (
    <div className='grid grid-cols-2 md:grid-cols-4 gap-2 items-center mt-1'>
        {SelectDaysOptions.map((item) => (
            <div
            key={item.id}
            className='p-3 border rounded-2xl bg-white hover:border-primary cursor-pointer'
            onClick={()=>onSelectedOption(item.title+":"+item.days)}
            >
                <h2 className='text-2xl'>{item.icon}</h2>
                <h2 className='font-semibold'>{item.title}</h2>
                <p className='text-sm text-gray-500'>{item.days}</p>
            </div>
        ))}
    </div>
  )
}

export default SelectDaysUi
