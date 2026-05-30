import { useState } from 'react';
import Card from '../common/Card';
import Button from '../common/Button';
import Loader from '../common/Loader';
import { resumeService } from '../../services/resumeService';

export default function ResumeUpload({ onUploadComplete }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [parsedData, setParsedData] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.type === 'application/pdf' || selectedFile.type.includes('wordprocessingml')) {
        setFile(selectedFile);
      } else {
        alert('Please upload a PDF or DOCX file');
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert('Please select a file');
      return;
    }

    setUploading(true);
    try {
      const result = await resumeService.parseResume(file);
      setParsedData(result);
      if (onUploadComplete) {
        onUploadComplete(result);
      }
    } catch (error) {
      alert('Failed to upload resume: ' + error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="border border-slate-200">
      <h2 className="text-xl font-semibold text-slate-800 mb-4">
        Upload Resume
      </h2>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Select Resume (PDF or DOCX)
          </label>
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
            className="block w-full text-sm text-slate-600
              file:mr-4 file:py-2.5 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-medium
              file:bg-slate-100 file:text-slate-700
              hover:file:bg-slate-200
              transition"
          />
        </div>

        {file && (
          <div className="bg-slate-50 border border-slate-200 p-3 rounded-md">
            <p className="text-sm text-slate-700">
              Selected file:
              <span className="ml-1 font-medium">{file.name}</span>
            </p>
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="w-full"
        >
          {uploading ? <Loader size="sm" /> : 'Upload & Parse Resume'}
        </Button>

        {parsedData && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-md p-4">
            <p className="text-sm font-medium text-emerald-800">
              ✓ Resume parsed successfully
            </p>

            {parsedData.summary && (
              <div className="mt-2">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Skills:{' '}
                  <span className="text-slate-700">
                    {parsedData.skills?.join(', ') || 'N/A'}
                  </span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
