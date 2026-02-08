'use client';

import React, { useState, useRef } from 'react';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Loader2, Upload, FileText, X } from 'lucide-react';
import { MEDICAL_TESTS } from '@/lib/constants/medicalTests';
import { supabase } from '@/lib/supabase/supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

type TestParameter = {
    name: string;
    unit: string;
    range: string;
}

type TestDefinition = {
    name: string;
    parameters: TestParameter[];
}

type MedicalTestsType = {
    [key: string]: TestDefinition[];
}

const medicalTestsData = MEDICAL_TESTS as MedicalTestsType;

interface UploadRecordFormProps {
    patientId?: string;
    onSuccess?: () => void;
    onCancel?: () => void;
}

export function UploadRecordForm({ patientId, onSuccess, onCancel }: UploadRecordFormProps) {
    const { user, role } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('doc');

    // Lab Test State
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [selectedTestIndex, setSelectedTestIndex] = useState<string>('');
    const [testDate, setTestDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [testValues, setTestValues] = useState<Record<string, string>>({});

    // Prescription State
    const [doctorName, setDoctorName] = useState('');
    const [prescriptionDate, setPrescriptionDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [prescriptionText, setPrescriptionText] = useState('');

    // Document/File Upload State
    const [file, setFile] = useState<File | null>(null);
    const [docTitle, setDocTitle] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Determine target user ID (Patient ID or Current User ID)
    const targetUserId = patientId || user?.id;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const resetForm = () => {
        setSelectedCategory('');
        setSelectedTestIndex('');
        setTestValues({});
        setDoctorName('');
        setPrescriptionText('');
        setTestDate(new Date().toISOString().split('T')[0]);
        setPrescriptionDate(new Date().toISOString().split('T')[0]);
        // Doc state
        setFile(null);
        setDocTitle('');
    };

    const handleDocumentSubmit = async () => {
        if (!file || !user || !targetUserId || !docTitle) return;
        setIsLoading(true);

        try {
            // 1. Upload File to Storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${targetUserId}/${Date.now()}.${fileExt}`;
            const { error: uploadError } = await supabase.storage
                .from('medical-records')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            // 2. Create DB Record
            const { error: dbError } = await supabase
                .from('medical_records')
                .insert({
                    user_id: targetUserId,
                    record_type: 'prescription', // Using prescription as generic for now
                    file_path: fileName,
                    doctor_name: role === 'doctor' ? user.email : 'Self Upload',
                    uploaded_by: role === 'doctor' ? 'doctor' : 'patient',
                    doctor_id: role === 'doctor' ? user.id : null,
                    test_name: docTitle,
                    date: new Date().toISOString(),
                    test_category: 'Document',
                    status: 'completed'
                });

            if (dbError) throw dbError;

            resetForm();
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('Error uploading document:', error);
            alert(`Upload failed: ${(error as Error).message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLabSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !targetUserId || !selectedCategory || !selectedTestIndex) return;

        setIsLoading(true);
        try {
            const test = medicalTestsData[selectedCategory][parseInt(selectedTestIndex)];

            const { error } = await supabase.from('medical_records').insert({
                user_id: targetUserId,
                record_type: 'lab_test',
                date: testDate || new Date().toISOString().split('T')[0],
                test_category: selectedCategory,
                test_name: test.name,
                test_results: testValues,
                uploaded_by: role === 'doctor' ? 'doctor' : 'patient',
                doctor_id: role === 'doctor' ? user.id : null,
            });

            if (error) throw error;

            resetForm();
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error("Error uploading lab test:", error);
            alert("Failed to upload record. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePrescriptionSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !targetUserId || !doctorName || !prescriptionText) return;

        setIsLoading(true);
        try {
            const { error } = await supabase.from('medical_records').insert({
                user_id: targetUserId,
                record_type: 'prescription',
                date: prescriptionDate || new Date().toISOString().split('T')[0],
                doctor_name: doctorName,
                prescription_text: prescriptionText,
                uploaded_by: role === 'doctor' ? 'doctor' : 'patient',
                doctor_id: role === 'doctor' ? user.id : null,
            });

            if (error) throw error;

            resetForm();
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error("Error uploading prescription:", error);
            alert("Failed to upload prescription. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    // Helper to get tests for selected category
    const availableTests = selectedCategory ? medicalTestsData[selectedCategory] : [];
    const selectedTest = (selectedCategory && selectedTestIndex !== '') ? availableTests[parseInt(selectedTestIndex)] : null;

    return (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="doc">File Upload</TabsTrigger>
                <TabsTrigger value="lab">Lab Test</TabsTrigger>
                <TabsTrigger value="prescription">Prescription</TabsTrigger>
            </TabsList>

            <TabsContent value="doc">
                <div className="space-y-4 py-2">
                    <div className="space-y-2">
                        <Label>Record Title</Label>
                        <Input
                            placeholder="e.g. Scanned Report, X-Ray, Previous Prescription"
                            value={docTitle}
                            onChange={(e) => setDocTitle(e.target.value)}
                        />
                    </div>

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                        {file ? (
                            <div className="flex items-center gap-2 text-medical-primary">
                                <FileText className="h-8 w-8" />
                                <span className="text-sm font-medium">{file.name}</span>
                                <Button size="icon" variant="ghost" type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ) : (
                            <>
                                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                                <p className="text-sm text-gray-500 font-medium">Click to upload file</p>
                                <p className="text-xs text-gray-400">PDF, JPG, PNG up to 10MB</p>
                            </>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            onChange={handleFileChange}
                            accept=".pdf,.jpg,.jpeg,.png"
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-2">
                        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
                        <Button onClick={handleDocumentSubmit} disabled={isLoading || !file || !docTitle} className="bg-medical-primary text-white">
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                            Upload File
                        </Button>
                    </div>
                </div>
            </TabsContent>

            <TabsContent value="lab">
                <form onSubmit={handleLabSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select value={selectedCategory} onValueChange={(val) => { setSelectedCategory(val); setSelectedTestIndex(''); setTestValues({}); }}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.keys(MEDICAL_TESTS).map(cat => (
                                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Test Name</Label>
                            <Select value={selectedTestIndex} onValueChange={setSelectedTestIndex} disabled={!selectedCategory}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Test" />
                                </SelectTrigger>
                                <SelectContent>
                                    {availableTests.map((test, idx) => (
                                        <SelectItem key={idx} value={idx.toString()}>{test.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Date of Test</Label>
                        <Input type="date" value={testDate} onChange={(e) => setTestDate(e.target.value)} required />
                    </div>

                    {selectedTest && (
                        <div className="border rounded-lg p-4 space-y-4 bg-muted/20">
                            <h3 className="font-semibold text-sm text-muted-foreground mb-2">Enter Results</h3>
                            {selectedTest.parameters.map((param) => (
                                <div key={param.name} className="gap-4 mb-3">
                                    <div className="flex justify-between mb-1">
                                        <Label className="text-sm font-medium">{param.name}</Label>
                                        <span className="text-xs text-muted-foreground">Normal: {param.range} {param.unit}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            type="text"
                                            placeholder="Value"
                                            value={testValues[param.name] || ''}
                                            onChange={(e) => setTestValues(prev => ({ ...prev, [param.name]: e.target.value }))}
                                        />
                                        <span className="text-sm text-muted-foreground w-12">{param.unit}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="pt-4 flex justify-end gap-2">
                        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
                        <Button type="submit" disabled={isLoading || !selectedTest}>
                            {isLoading ? <LoadingSpinner size={16} className="mr-2 text-white" /> : null}
                            Save Record
                        </Button>
                    </div>
                </form>
            </TabsContent>

            <TabsContent value="prescription">
                <form onSubmit={handlePrescriptionSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Doctor&apos;s Name</Label>
                            <Input
                                placeholder="Dr. Smith"
                                value={doctorName}
                                onChange={(e) => setDoctorName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Date</Label>
                            <Input
                                type="date"
                                value={prescriptionDate}
                                onChange={(e) => setPrescriptionDate(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Prescription Details</Label>
                        <Textarea
                            placeholder="Enter medications, dosage, and instructions..."
                            className="min-h-[150px]"
                            value={prescriptionText}
                            onChange={(e) => setPrescriptionText(e.target.value)}
                            required
                        />
                    </div>

                    <div className="pt-4 flex justify-end gap-2">
                        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                            Save Prescription
                        </Button>
                    </div>
                </form>
            </TabsContent>
        </Tabs>
    );
}
