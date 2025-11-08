

import React, { useState, useEffect } from 'react';
import { getLetterTemplates, addLetterTemplate, deleteLetterTemplate } from '../services/automationService';
import { LetterTemplate } from '../types';
import { TrashIcon, PlusIcon } from '../components/Icons';

// Helper to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = (reader.result as string).split(',')[1];
            if (result) {
                resolve(result);
            } else {
                reject(new Error("Failed to convert file to base64."));
            }
        };
        reader.onerror = error => reject(error);
    });
};

const LetterTemplates: React.FC = () => {
    const [templates, setTemplates] = useState<LetterTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newTemplateName, setNewTemplateName] = useState('');
    const [newTemplateFile, setNewTemplateFile] = useState<File | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = async () => {
        setLoading(true);
        try {
            const data = await getLetterTemplates();
            setTemplates(data);
        } catch (error) {
            console.error("Failed to fetch letter templates:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredTemplates = React.useMemo(() => {
        if (!searchTerm.trim()) return templates;
        const lowercasedFilter = searchTerm.toLowerCase();
        return templates.filter(t => t.name.toLowerCase().includes(lowercasedFilter) || t.fileName.toLowerCase().includes(lowercasedFilter));
    }, [templates, searchTerm]);

    const handleOpenModal = () => {
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setNewTemplateName('');
        setNewTemplateFile(null);
    };

    const handleSave = async () => {
        if (!newTemplateName || !newTemplateFile) {
            alert('لطفا نام قالب و فایل Word مربوطه را انتخاب کنید.');
            return;
        }

        try {
            const fileContent = await fileToBase64(newTemplateFile);
            
            const dataToSave: Omit<LetterTemplate, 'id'> = {
                name: newTemplateName,
                fileName: newTemplateFile.name,
                templateBody: fileContent,
            };
            
            const updatedTemplates = await addLetterTemplate(dataToSave);
            setTemplates(updatedTemplates);
            handleCloseModal();
        } catch (error) {
            console.error("Failed to save template:", error);
            alert("خطا در ذخیره سازی قالب.");
        }
    };

    const handleDelete = async (templateId: number, name: string) => {
        if (window.confirm(`آیا از حذف قالب "${name}" اطمینان دارید؟`)) {
            try {
                const updatedTemplates = await deleteLetterTemplate(templateId);
                setTemplates(updatedTemplates);
            } catch (error) {
                console.error("Failed to delete template:", error);
                alert("خطا در حذف قالب.");
            }
        }
    };

    if (loading) {
        return <div className="text-center p-10">در حال بارگذاری...</div>;
    }

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">مدیریت قالب نامه‌ها (Word)</h2>
                <div className="flex items-center space-x-2">
                    <input
                        type="text"
                        placeholder="جستجو در نام قالب..."
                        className="p-2 border border-gray-300 rounded-md text-sm w-64"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                    <button onClick={handleOpenModal} className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 flex items-center">
                       <PlusIcon className="w-5 h-5 ml-2" /> افزودن قالب جدید
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="w-full text-sm text-right">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="p-3 font-semibold">نام قالب</th>
                            <th className="p-3 font-semibold">نام فایل Word</th>
                            <th className="p-3 font-semibold">عملیات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTemplates.map((template) => (
                            <tr key={template.id} className="border-b hover:bg-gray-50">
                                <td className="p-3 font-medium">{template.name}</td>
                                <td className="p-3 text-gray-600 font-mono text-xs">{template.fileName}</td>
                                <td className="p-3">
                                    <div className="flex space-x-2">
                                        <button onClick={() => handleDelete(template.id, template.name)} className="text-red-600 hover:text-red-800" title="حذف"><TrashIcon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                         {filteredTemplates.length === 0 && !loading && (
                            <tr>
                                <td colSpan={3} className="text-center p-4 text-gray-500">
                                    هیچ قالبی یافت نشد.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
                    <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-lg">
                        <h3 className="text-xl font-bold mb-6">افزودن قالب جدید</h3>
                        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">نام قالب*</label>
                                    <input type="text" value={newTemplateName} onChange={e => setNewTemplateName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" required />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">فایل قالب (.docx)*</label>
                                    <input 
                                        type="file" 
                                        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                        onChange={e => setNewTemplateFile(e.target.files ? e.target.files[0] : null)}
                                        className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                                        required
                                    />
                                    <p className="text-xs text-gray-500 mt-2">
                                        فایل Word را که شامل سربرگ و متن‌های پیش‌فرض است، انتخاب کنید.
                                    </p>
                                </div>
                            </div>
                            <div className="mt-8 flex justify-end space-x-3">
                                <button type="button" onClick={handleCloseModal} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">انصراف</button>
                                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">ذخیره</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LetterTemplates;