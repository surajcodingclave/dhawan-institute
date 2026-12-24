'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { useAdmissionsStore } from '@/lib/stores/admissions-store';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ChevronDown,
  ChevronUp,
  Send,
} from 'lucide-react';

const faqs = [
  {
    question: 'What is the admission process?',
    answer:
      'The admission process involves online registration, document submission, entrance test (for Class 3 and above), personal interview, and final admission approval. The entire process typically takes 2-3 weeks from the date of application.',
  },
  {
    question: 'What is the age criteria for admission?',
    answer:
      'Nursery: 3+ years, LKG: 4+ years, UKG: 5+ years, Class I: 5.5+ years as on 31st March of the academic year. For higher classes, the age should correspond to the class applied for with appropriate previous schooling.',
  },
  {
    question: 'Is there an entrance test?',
    answer:
      'Yes, an entrance test is conducted for admissions to Class 3 and above. The test covers English, Mathematics, and General Awareness. For pre-primary and primary classes (Nursery to Class 2), there is an informal interaction with the child.',
  },
  {
    question: 'What documents are required for admission?',
    answer:
      'The main documents required are: Birth Certificate, Transfer Certificate (for Class 2 and above), Aadhaar Card, Report Card of the last 2 years, 4 Passport-size Photographs, and Address Proof. Additional documents may be required for specific categories.',
  },
  {
    question: 'What is the fee structure?',
    answer:
      'The fee structure varies by class level. Registration fee is Rs. 500, and admission fees range from Rs. 5,000 to Rs. 15,000 depending on the class. For the complete fee structure, please visit our Admissions page or contact the office.',
  },
  {
    question: 'Do you provide transport facility?',
    answer:
      'Yes, we provide transport facility covering 8 major routes across Lucknow including Gomti Nagar, Indira Nagar, Aliganj, Hazratganj, Mahanagar, Alambagh, Chinhat, and Rajajipuram. GPS-tracked buses ensure student safety.',
  },
  {
    question: 'Are scholarships available?',
    answer:
      'Yes, we offer both merit-based and need-based scholarships. Merit scholarships are awarded to students scoring above 90% in the previous academic year. Need-based financial assistance is available upon application with supporting documents.',
  },
  {
    question: 'What is the medium of instruction?',
    answer:
      'The medium of instruction is English. Hindi is taught as a second language from Class 1 onwards. Sanskrit is introduced as an optional third language from Class 6.',
  },
];

const classOptions = [
  'Nursery',
  'LKG',
  'UKG',
  ...Array.from({ length: 11 }, (_, i) => `Class ${i + 1}`),
];

export default function ContactPage() {
  const { schoolName, address, phone, email } = useSettingsStore();
  const addInquiry = useAdmissionsStore((s) => s.addInquiry);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [parentName, setParentName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [studentName, setStudentName] = useState('');
  const [selectedClass, setSelectedClass] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = () => {
    if (!parentName.trim() || !phoneNumber.trim()) {
      toast.error('Name and phone are required');
      return;
    }
    const inquiry = addInquiry({
      name: parentName.trim(),
      email: emailAddress.trim(),
      phone: phoneNumber.trim(),
      classInterest: selectedClass,
      subject: studentName.trim()
        ? `Admission inquiry for ${studentName.trim()}`
        : 'Admission Inquiry',
      message: message.trim(),
    });
    toast.success(`Inquiry submitted (${inquiry.id})`);
    setParentName('');
    setPhoneNumber('');
    setEmailAddress('');
    setStudentName('');
    setSelectedClass('');
    setMessage('');
  };

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 py-16 text-center text-white">
        <h1 className="text-4xl font-bold tracking-tight">Contact Us</h1>
        <p className="mt-3 text-lg text-blue-100">
          We&apos;d love to hear from you
        </p>
      </div>

      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
                <MapPin className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-sm font-semibold">Our Address</h3>
              <p className="mt-2 text-sm text-muted-foreground">{address}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                <Phone className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-sm font-semibold">Phone Numbers</h3>
              <p className="mt-2 text-sm text-muted-foreground">{phone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center p-6 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100">
                <Mail className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-sm font-semibold">Email Addresses</h3>
              <p className="mt-2 text-sm text-muted-foreground">{email}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-100">
              <Clock className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Office Hours</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Monday - Saturday: 7:30 AM - 2:30 PM
              </p>
              <p className="text-sm text-muted-foreground">Sunday: Closed</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Admission Inquiry</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="parent-name">Parent / Guardian Name</Label>
                <Input
                  id="parent-name"
                  placeholder="Enter full name"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="+91 XXXXX-XXXXX"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={emailAddress}
                  onChange={(e) => setEmailAddress(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="student-name">Student Name</Label>
                <Input
                  id="student-name"
                  placeholder="Enter student name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Class Interested In</Label>
                <Select
                  value={selectedClass}
                  onValueChange={(v) => v && setSelectedClass(v)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {classOptions.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="message">Query / Message</Label>
                <Textarea
                  id="message"
                  placeholder="Type your query or message here..."
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
            </div>
            <Button className="mt-4" onClick={handleSubmit}>
              <Send className="mr-2 h-4 w-4" />
              Submit Inquiry
            </Button>
          </CardContent>
        </Card>

        <div>
          <h2 className="mb-4 text-2xl font-bold tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2">
            {faqs.map((faq, idx) => (
              <Card key={idx}>
                <button
                  className="flex w-full items-center justify-between p-4 text-left"
                  onClick={() =>
                    setOpenIndex(openIndex === idx ? null : idx)
                  }
                >
                  <span className="text-sm font-medium">{faq.question}</span>
                  {openIndex === idx ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                </button>
                {openIndex === idx && (
                  <div className="border-t px-4 pb-4 pt-3">
                    <p className="text-sm text-muted-foreground">
                      {faq.answer}
                    </p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>

        <Card className="overflow-hidden">
          <CardContent className="flex flex-col items-center justify-center gap-3 bg-gray-50 p-12 text-center dark:bg-gray-900">
            <MapPin className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm font-medium">View on Google Maps</p>
            <p className="text-xs text-muted-foreground">
              {schoolName}, {address}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
