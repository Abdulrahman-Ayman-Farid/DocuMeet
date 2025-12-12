import React, { useCallback, useState } from 'react';
import { Upload, FileText, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { UploadedFile } from '../types';

interface FileUploaderProps {
  onFileLoaded: (file: UploadedFile) => void;
  isProcessing: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileLoaded, isProcessing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback((file: File) => {
    setError(null);
    if (!file) return;

    // Basic validation
    const validTypes = ['application/pdf', 'text/plain', 'text/markdown', 'text/csv', 'application/json'];
    if (!validTypes.includes(file.type) && !file.name.endsWith('.md')) { // .md often has empty type
       setError("Unsupported file type. Please upload PDF, TXT, MD, CSV, or JSON.");
       return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit check
        setError("File is too large (max 5MB).");
        return;
    }

    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onFileLoaded({
        name: file.name,
        type: file.type,
        data: result,
        mimeType: file.type || 'text/plain'
      });
    };
    reader.onerror = () => setError("Failed to read file.");
    reader.readAsDataURL(file);
  }, [onFileLoaded]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setFileName(null);
    setError(null);
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <div 
        className={`relative group flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed transition-all duration-300 ease-in-out
          ${dragActive ? 'border-zinc-800 bg-zinc-50' : 'border-zinc-300 bg-white hover:border-zinc-400'}
          ${fileName ? 'border-green-500 bg-green-50/30' : ''}
          ${error ? 'border-red-400 bg-red-50' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
          onChange={handleChange}
          disabled={isProcessing}
          accept=".pdf,.txt,.md,.csv,.json"
        />

        <div className="flex flex-col items-center text-center p-6 space-y-4 pointer-events-none">
          {isProcessing ? (
             <div className="flex flex-col items-center animate-pulse">
                <Loader2 className="w-10 h-10 text-zinc-800 animate-spin mb-3" />
                <p className="text-sm font-medium text-zinc-600">Analyzing document...</p>
             </div>
          ) : fileName ? (
            <>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900 line-clamp-1 break-all">{fileName}</p>
                <p className="text-xs text-zinc-500 mt-1">Ready to process</p>
              </div>
            </>
          ) : error ? (
            <>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                 <AlertCircle className="w-6 h-6 text-red-500" />
              </div>
              <p className="text-sm text-red-600 font-medium px-4">{error}</p>
            </>
          ) : (
            <>
              <div className="w-12 h-12 bg-zinc-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Upload className="w-6 h-6 text-zinc-600" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-zinc-900">
                  <span className="font-semibold text-zinc-900">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-zinc-500">PDF, TXT, MD, CSV, JSON (max 5MB)</p>
              </div>
            </>
          )}
        </div>
      </div>

      {fileName && !isProcessing && (
         <button 
           onClick={clearFile}
           className="mt-4 w-full py-2 px-4 flex items-center justify-center gap-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
         >
           <X className="w-4 h-4" /> Remove File
         </button>
      )}
    </div>
  );
};

export default FileUploader;
