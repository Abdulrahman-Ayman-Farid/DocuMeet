import React, { useState } from 'react';
import { Layout, FileText, Settings, HelpCircle } from 'lucide-react';
import FileUploader from './components/FileUploader';
import TimelineView from './components/TimelineView';
import ChatWidget from './components/ChatWidget';
import { generateAgenda } from './services/geminiService';
import { Agenda, UploadedFile } from './types';

const App: React.FC = () => {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [agenda, setAgenda] = useState<Agenda | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileLoaded = async (uploadedFile: UploadedFile) => {
    setFile(uploadedFile);
    setIsProcessing(true);
    setAgenda(null);
    setError(null);

    try {
      const generatedAgenda = await generateAgenda(uploadedFile);
      setAgenda(generatedAgenda);
    } catch (err) {
      console.error(err);
      setError("Failed to generate agenda. Please check your API key and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden">
      {/* Left Sidebar / Panel */}
      <aside className="w-80 bg-white border-r border-zinc-200 flex-shrink-0 hidden md:flex flex-col z-20 shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]">
        <div className="p-6 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white">
              <Layout className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-zinc-900 tracking-tight">DocuMeet</h1>
          </div>
        </div>

        <div className="p-6 flex-1 flex flex-col gap-8 overflow-y-auto">
          <div>
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">
              Upload Document
            </h2>
            <FileUploader 
              onFileLoaded={handleFileLoaded} 
              isProcessing={isProcessing} 
            />
          </div>

          <div className="space-y-4">
             <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Instructions
            </h2>
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 text-sm text-zinc-600 leading-relaxed">
               <p>Upload a meeting transcript, project brief, or notes.</p>
               <p className="mt-2">Our AI will extract:</p>
               <ul className="list-disc list-inside mt-1 ml-1 space-y-1 text-zinc-500">
                 <li>Stakeholders</li>
                 <li>Timeline & Duration</li>
                 <li>Topics & Owners</li>
               </ul>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-zinc-100">
          <button className="flex items-center gap-3 text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 w-full p-2 rounded-lg transition-colors">
            <Settings className="w-4 h-4" /> Settings
          </button>
          <button className="flex items-center gap-3 text-sm font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 w-full p-2 rounded-lg transition-colors">
            <HelpCircle className="w-4 h-4" /> Help & Support
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Mobile Header */}
        <div className="md:hidden bg-white border-b border-zinc-200 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Layout className="w-6 h-6 text-zinc-900" />
            <h1 className="font-bold text-zinc-900">DocuMeet</h1>
          </div>
        </div>

        {/* Mobile Upload (only if no file) */}
        <div className="md:hidden p-4">
           {!file && <FileUploader onFileLoaded={handleFileLoaded} isProcessing={isProcessing} />}
        </div>

        {/* Content Scroll Area */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth p-4 md:p-8 relative">
           {error ? (
              <div className="max-w-md mx-auto mt-20 p-6 bg-red-50 border border-red-100 rounded-xl text-center">
                 <p className="text-red-600 font-medium">{error}</p>
                 <button 
                   onClick={() => setError(null)}
                   className="mt-4 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm hover:bg-red-50 transition-colors"
                 >
                   Try Again
                 </button>
              </div>
           ) : (
             <TimelineView agenda={agenda} />
           )}
        </div>
      </main>

      {/* Floating Chat Widget */}
      <ChatWidget uploadedFile={file} />
    </div>
  );
};

export default App;
