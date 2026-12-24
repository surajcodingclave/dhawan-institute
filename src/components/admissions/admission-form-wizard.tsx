'use client';

import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { StepIndicator } from '@/components/admissions/step-indicator';
import { requiredDocuments } from '@/data/admissions';
import { calculateSiblingFee, getSiblingOrderLabel, formatINR } from '@/data/families';
import { useAdmissionsStore } from '@/lib/stores/admissions-store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { todayISO } from '@/lib/ids';
import { Camera, CheckCircle2, Upload, ChevronLeft, ChevronRight, AlertCircle, Gift } from 'lucide-react';

const STEPS = ['Student Info', 'Parent Details', 'Education', 'Documents', 'Review'];

const CLASS_OPTIONS = ['Nursery', 'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4', 'Class 5', 'Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const CATEGORIES = ['General', 'SC', 'ST', 'OBC', 'EWS'];
const INCOME_OPTIONS = ['Below ₹2 Lakh', '₹2-5 Lakh', '₹5-10 Lakh', '₹10-20 Lakh', 'Above ₹20 Lakh'];
const BOARD_OPTIONS = ['CBSE', 'ICSE', 'UP Board', 'Other'];
const CHANGE_REASONS = ['Transfer', 'Relocation', 'New Admission', 'Seeking Better Education', 'Other'];

function RequiredMark() {
  return <span className="text-red-500 ml-0.5">*</span>;
}

export function AdmissionFormWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [submittedNo, setSubmittedNo] = useState<string | null>(null);
  const addApplication = useAdmissionsStore((s) => s.addApplication);
  const students = useStudentsStore((s) => s.students);

  // Step 1: Student Information
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [classApplied, setClassApplied] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [category, setCategory] = useState('');
  const [religion, setReligion] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [photoFile, setPhotoFile] = useState<string | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  // Step 2: Parent/Guardian Information
  const [fatherName, setFatherName] = useState('');
  const [fatherOccupation, setFatherOccupation] = useState('');
  const [fatherMobile, setFatherMobile] = useState('');
  const [fatherEmail, setFatherEmail] = useState('');
  const [motherName, setMotherName] = useState('');
  const [motherOccupation, setMotherOccupation] = useState('');
  const [motherMobile, setMotherMobile] = useState('');
  const [sameAsAbove, setSameAsAbove] = useState(true);
  const [guardianName, setGuardianName] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Lucknow');
  const [state, setState] = useState('Uttar Pradesh');
  const [pinCode, setPinCode] = useState('');
  const [hasSibling, setHasSibling] = useState(false);
  const [siblingStudentId, setSiblingStudentId] = useState('');
  const [siblingName, setSiblingName] = useState('');
  const [siblingClass, setSiblingClass] = useState('');

  // Step 3: Previous Education
  const [prevSchool, setPrevSchool] = useState('');
  const [board, setBoard] = useState('');
  const [lastClass, setLastClass] = useState('');
  const [percentage, setPercentage] = useState('');
  const [reasonForChange, setReasonForChange] = useState('');
  const [tcNumber, setTcNumber] = useState('');

  // Step 4: Document Upload
  const [uploadedDocs, setUploadedDocs] = useState<Record<string, string>>({});
  const docRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Step 5: Terms
  const [termsAccepted, setTermsAccepted] = useState(false);

  const isNurseryOrKG = classApplied === 'Nursery' || classApplied === 'KG';
  const uploadedCount = Object.keys(uploadedDocs).length;

  function handleDocUpload(docId: string, file: File) {
    setUploadedDocs((prev) => ({ ...prev, [docId]: file.name }));
  }

  function handleNext() {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((s) => s + 1);
    }
  }

  function handleBack() {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    }
  }

  function handleSubmit() {
    if (submittedNo) return;
    if (!fullName.trim() || !fatherName.trim() || !fatherMobile.trim()) {
      toast.error('Please fill required student and parent details.');
      return;
    }
    if (!termsAccepted) {
      toast.error('Please accept the declaration to submit.');
      return;
    }

    const familyNote =
      hasSibling && siblingStudentId
        ? `Family link: sibling ${siblingName || siblingStudentId} (${siblingStudentId})`
        : undefined;

    const previousSchool = isNurseryOrKG
      ? familyNote
        ? `N/A. ${familyNote}`
        : 'N/A'
      : [prevSchool || 'N/A', familyNote].filter(Boolean).join('. ');

    const application = addApplication({
      studentName: fullName.trim(),
      class: classApplied,
      parentName: fatherName.trim(),
      parentPhone: fatherMobile.trim(),
      parentEmail: fatherEmail.trim(),
      dob,
      gender,
      previousSchool,
      stage: 'Application',
      appliedDate: todayISO(),
      source: 'Website',
      interviewRemarks: familyNote,
      documents: requiredDocuments.map((doc) => ({
        name: doc.name,
        submitted: Boolean(uploadedDocs[doc.id]),
      })),
    });

    setSubmittedNo(application.applicationNo);
    toast.success(`Application submitted: ${application.applicationNo}`);
  }

  // ─── Step 1: Student Information ───
  function renderStudentInfo() {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="fullName">Full Name<RequiredMark /></Label>
            <Input id="fullName" placeholder="Enter student's full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dob">Date of Birth</Label>
            <Input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Gender</Label>
            <Select value={gender} onValueChange={(v) => v && setGender(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Class Applied For</Label>
            <Select value={classApplied} onValueChange={(v) => v && setClassApplied(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                {CLASS_OPTIONS.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Blood Group</Label>
            <Select value={bloodGroup} onValueChange={(v) => v && setBloodGroup(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select blood group" />
              </SelectTrigger>
              <SelectContent>
                {BLOOD_GROUPS.map((bg) => (
                  <SelectItem key={bg} value={bg}>{bg}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => v && setCategory(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="religion">Religion</Label>
            <Input id="religion" placeholder="Enter religion" value={religion} onChange={(e) => setReligion(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="aadhaar">Aadhaar Number</Label>
            <Input id="aadhaar" placeholder="XXXX-XXXX-XXXX" value={aadhaar} onChange={(e) => setAadhaar(e.target.value)} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Student Photo</Label>
          <div
            className="border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
            onClick={() => photoRef.current?.click()}
          >
            {photoFile ? (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <CheckCircle2 className="h-5 w-5" />
                <span>{photoFile}</span>
              </div>
            ) : (
              <>
                <Camera className="h-8 w-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Upload Photo</span>
              </>
            )}
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setPhotoFile(file.name);
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // ─── Step 2: Parent/Guardian Information ───
  function renderParentInfo() {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Father&apos;s Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="fatherName">Father&apos;s Name<RequiredMark /></Label>
              <Input id="fatherName" placeholder="Enter father's name" value={fatherName} onChange={(e) => setFatherName(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fatherOccupation">Father&apos;s Occupation</Label>
              <Input id="fatherOccupation" placeholder="Enter occupation" value={fatherOccupation} onChange={(e) => setFatherOccupation(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fatherMobile">Father&apos;s Mobile<RequiredMark /></Label>
              <Input id="fatherMobile" placeholder="Enter mobile number" value={fatherMobile} onChange={(e) => setFatherMobile(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="fatherEmail">Father&apos;s Email</Label>
              <Input id="fatherEmail" type="email" placeholder="Enter email address" value={fatherEmail} onChange={(e) => setFatherEmail(e.target.value)} />
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Mother&apos;s Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="motherName">Mother&apos;s Name</Label>
              <Input id="motherName" placeholder="Enter mother's name" value={motherName} onChange={(e) => setMotherName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="motherOccupation">Mother&apos;s Occupation</Label>
              <Input id="motherOccupation" placeholder="Enter occupation" value={motherOccupation} onChange={(e) => setMotherOccupation(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="motherMobile">Mother&apos;s Mobile</Label>
              <Input id="motherMobile" placeholder="Enter mobile number" value={motherMobile} onChange={(e) => setMotherMobile(e.target.value)} />
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-semibold text-muted-foreground">Guardian Details</h3>
            <label className="flex items-center gap-1.5 text-sm text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={sameAsAbove}
                onChange={(e) => setSameAsAbove(e.target.checked)}
                className="rounded border-gray-300"
              />
              Same as above
            </label>
          </div>
          {!sameAsAbove && (
            <div className="space-y-1.5">
              <Label htmlFor="guardianName">Guardian Name</Label>
              <Input id="guardianName" placeholder="Enter guardian's name" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} />
            </div>
          )}
        </div>

        <Separator />

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 flex items-center gap-2">
            <Gift className="h-4 w-4" />
            Sibling Already Enrolled?
          </h3>
          <label className="flex items-center gap-2 text-sm cursor-pointer mb-4">
            <input
              type="checkbox"
              checked={hasSibling}
              onChange={(e) => setHasSibling(e.target.checked)}
              className="rounded border-gray-300"
            />
            Yes — we already have a child studying at this school
          </label>
          {hasSibling && (
            <div className="space-y-4 rounded-lg border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="text-xs text-muted-foreground">
                Linking to an existing sibling activates family fee billing and tuition concession
                (15% for 2nd child, 25% for 3rd+, on tuition only).
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Existing Sibling</Label>
                  <Select
                    value={siblingStudentId}
                    onValueChange={(v) => {
                      if (!v) return;
                      setSiblingStudentId(v);
                      const s = students.find((x) => x.id === v);
                      if (s) {
                        setSiblingName(s.name);
                        setSiblingClass(`${s.class}-${s.section}`);
                        setFatherName(s.fatherName);
                        setMotherName(s.motherName);
                        setFatherMobile(s.phone);
                        setFatherEmail(s.email);
                        setAddress(s.address);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select enrolled sibling" />
                    </SelectTrigger>
                    <SelectContent>
                      {students
                        .filter((s) => s.status === 'active')
                        .slice(0, 20)
                        .map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name} — Class {s.class}-{s.section} ({s.id})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Sibling Class</Label>
                  <Input value={siblingClass} readOnly placeholder="Auto-filled" />
                </div>
              </div>
              {siblingStudentId && (
                <div className="rounded-md bg-white border p-3 text-sm">
                  <p className="font-medium text-emerald-700">Estimated sibling concession preview</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    New applicant would be treated as {getSiblingOrderLabel(2)} — about{' '}
                    {formatINR(calculateSiblingFee(5, 2).discountAmount)} off per month on Class 5
                    tuition (exact amount depends on applied class). Fees are billed monthly.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <Separator />

        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Financial &amp; Address</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Annual Family Income</Label>
              <Select value={annualIncome} onValueChange={(v) => v && setAnnualIncome(v)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select income range" />
                </SelectTrigger>
                <SelectContent>
                  {INCOME_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            <Label htmlFor="address">Residential Address</Label>
            <Textarea id="address" rows={3} placeholder="Enter complete residential address" value={address} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={state} onChange={(e) => setState(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pinCode">PIN Code</Label>
              <Input id="pinCode" placeholder="Enter PIN code" value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Step 3: Previous Education ───
  function renderPreviousEducation() {
    if (isNurseryOrKG) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground font-medium">Not applicable</p>
          <p className="text-sm text-muted-foreground/70 mt-1">
            Previous education details are not required for Nursery/KG admissions.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="prevSchool">Previous School Name</Label>
            <Input id="prevSchool" placeholder="Enter school name" value={prevSchool} onChange={(e) => setPrevSchool(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Board/Affiliation</Label>
            <Select value={board} onValueChange={(v) => v && setBoard(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select board" />
              </SelectTrigger>
              <SelectContent>
                {BOARD_OPTIONS.map((b) => (
                  <SelectItem key={b} value={b}>{b}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lastClass">Last Class Attended</Label>
            <Input id="lastClass" placeholder="Enter last class" value={lastClass} onChange={(e) => setLastClass(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="percentage">Percentage/Grade Obtained</Label>
            <Input id="percentage" placeholder="e.g. 85% or A+" value={percentage} onChange={(e) => setPercentage(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Reason for Change</Label>
            <Select value={reasonForChange} onValueChange={(v) => v && setReasonForChange(v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                {CHANGE_REASONS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tcNumber">Transfer Certificate Number</Label>
            <Input id="tcNumber" placeholder="Optional" value={tcNumber} onChange={(e) => setTcNumber(e.target.value)} />
          </div>
        </div>
      </div>
    );
  }

  // ─── Step 4: Document Upload ───
  function renderDocumentUpload() {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Upload required documents for the admission application.</p>
          <Badge variant="secondary">{uploadedCount} of {requiredDocuments.length} documents uploaded</Badge>
        </div>
        <div className="space-y-3">
          {requiredDocuments.map((doc) => (
            <div key={doc.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{doc.name}</span>
                    <Badge variant={doc.mandatory ? 'default' : 'secondary'} className="text-[10px] h-4">
                      {doc.mandatory ? 'Mandatory' : 'Optional'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{doc.description}</p>
                </div>
              </div>
              <div
                className="border-2 border-dashed rounded-md p-3 flex items-center justify-center gap-2 cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
                onClick={() => docRefs.current[doc.id]?.click()}
              >
                {uploadedDocs[doc.id] ? (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{uploadedDocs[doc.id]}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Choose File</span>
                  </>
                )}
                <input
                  ref={(el) => { docRefs.current[doc.id] = el; }}
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleDocUpload(doc.id, file);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─── Step 5: Review & Submit ───
  function renderReview() {
    return (
      <div className="space-y-5">
        {/* Student Information */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Student Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4 text-sm">
              <div>
                <span className="text-muted-foreground">Name</span>
                <p className="font-medium">{fullName || '---'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Date of Birth</span>
                <p className="font-medium">{dob || '---'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Gender</span>
                <p className="font-medium">{gender || '---'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Class Applied</span>
                <p className="font-medium">{classApplied || '---'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Blood Group</span>
                <p className="font-medium">{bloodGroup || '---'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Category</span>
                <p className="font-medium">{category || '---'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Parent Information */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Parent Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4 text-sm">
              <div>
                <span className="text-muted-foreground">Father&apos;s Name</span>
                <p className="font-medium">{fatherName || '---'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Father&apos;s Mobile</span>
                <p className="font-medium">{fatherMobile || '---'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Mother&apos;s Name</span>
                <p className="font-medium">{motherName || '---'}</p>
              </div>
              <div className="col-span-2 md:col-span-3">
                <span className="text-muted-foreground">Address</span>
                <p className="font-medium">{address ? `${address}, ${city}, ${state} ${pinCode}` : '---'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Previous Education */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Previous Education</CardTitle>
          </CardHeader>
          <CardContent>
            {isNurseryOrKG ? (
              <p className="text-sm text-muted-foreground">Not applicable (Nursery/KG)</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-y-3 gap-x-4 text-sm">
                <div>
                  <span className="text-muted-foreground">School</span>
                  <p className="font-medium">{prevSchool || '---'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Board</span>
                  <p className="font-medium">{board || '---'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Percentage/Grade</span>
                  <p className="font-medium">{percentage || '---'}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Documents */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {requiredDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center gap-2 text-sm">
                  {uploadedDocs[doc.id] ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <span className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                  )}
                  <span className={uploadedDocs[doc.id] ? 'text-foreground' : 'text-muted-foreground'}>
                    {doc.name}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Terms */}
        <div className="border rounded-lg p-4 bg-muted/30">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="mt-1 rounded border-gray-300"
              disabled={Boolean(submittedNo)}
            />
            <span className="text-sm text-muted-foreground leading-relaxed">
              I hereby declare that all information provided is true and correct to the best of my knowledge. I understand that any false information may lead to cancellation of admission.
            </span>
          </label>
        </div>

        {submittedNo && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm">
            <p className="font-medium text-green-800">Application submitted successfully</p>
            <p className="mt-1 text-green-700">
              Application number: <span className="font-semibold">{submittedNo}</span>
            </p>
          </div>
        )}
      </div>
    );
  }

  const stepContent = [renderStudentInfo, renderParentInfo, renderPreviousEducation, renderDocumentUpload, renderReview];

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">New Admission Application</CardTitle>
          <div className="pt-4">
            <StepIndicator steps={STEPS} currentStep={currentStep} />
          </div>
        </CardHeader>
        <CardContent>
          <Separator className="mb-6" />

          <div className="min-h-[420px]">
            {stepContent[currentStep]()}
          </div>

          <Separator className="mt-6 mb-4" />

          <div className="flex items-center justify-end gap-3">
            {currentStep > 0 && (
              <Button variant="outline" onClick={handleBack}>
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
            )}
            {currentStep < STEPS.length - 1 ? (
              <Button onClick={handleNext}>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} className="w-full sm:w-auto" disabled={Boolean(submittedNo)}>
                {submittedNo ? 'Submitted' : 'Submit Application'}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
