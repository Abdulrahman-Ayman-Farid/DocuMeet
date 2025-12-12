import React from 'react';
import { Agenda, AgendaItem } from '../types';
import { Calendar, Clock, User, Users } from 'lucide-react';

interface TimelineViewProps {
  agenda: Agenda | null;
}

const TimelineView: React.FC<TimelineViewProps> = ({ agenda }) => {
  if (!agenda) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-400 space-y-4">
        <Calendar className="w-16 h-16 opacity-20" />
        <p>Upload a document to generate the agenda timeline</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header */}
      <div className="mb-12 border-b border-zinc-200 pb-8">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{agenda.title}</h1>
            <p className="text-zinc-500 text-lg flex items-center gap-2">
               <Calendar className="w-5 h-5" />
               {agenda.date || "Date TBD"}
            </p>
            <p className="text-zinc-600 max-w-2xl mt-4 leading-relaxed">{agenda.summary}</p>
          </div>
          
          <div className="bg-zinc-50 p-5 rounded-xl border border-zinc-100 shadow-sm min-w-[200px]">
            <h3 className="text-sm font-semibold text-zinc-900 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users className="w-4 h-4" /> Stakeholders
            </h3>
            <ul className="space-y-2">
              {agenda.stakeholders.map((person, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm text-zinc-600">
                  <div className="w-6 h-6 rounded-full bg-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-600">
                    {person.charAt(0)}
                  </div>
                  {person}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-[85px] md:left-[120px] top-4 bottom-0 w-px bg-zinc-200" />

        <div className="space-y-8">
          {agenda.items.map((item, index) => (
            <div key={index} className="relative flex group">
              {/* Time Column */}
              <div className="w-[85px] md:w-[120px] pt-1 pr-6 text-right flex-shrink-0">
                <span className="block text-sm font-bold text-zinc-900">{item.startTime}</span>
                <span className="block text-xs font-medium text-zinc-500 mt-1">{item.duration}</span>
              </div>

              {/* Timeline Node */}
              <div className="absolute left-[85px] md:left-[120px] -ml-[5px] mt-1.5 w-[11px] h-[11px] rounded-full border-2 border-white bg-zinc-400 group-hover:bg-zinc-900 group-hover:scale-125 transition-all shadow-sm z-10" />

              {/* Content Card */}
              <div className="flex-1 ml-6 md:ml-10 bg-white rounded-xl border border-zinc-200 p-5 shadow-sm hover:shadow-md transition-shadow group-hover:border-zinc-300">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <h3 className="text-lg font-semibold text-zinc-900">{item.topic}</h3>
                  {item.owner && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 text-xs font-medium text-zinc-600">
                      <User className="w-3 h-3" />
                      {item.owner}
                    </span>
                  )}
                </div>
                <p className="text-zinc-600 text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TimelineView;
