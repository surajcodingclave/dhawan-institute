'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useBatches } from '@/hooks/use-batches';
import { useSettingsStore } from '@/lib/stores/settings-store';
import { User, Phone, Mail, MapPin, Shield } from 'lucide-react';

export default function StudentProfilePage() {
  const student = useCurrentStudent();
  const batches = useBatches();
  const academicYear = useSettingsStore((s) => s.academicYear);
  const batch = student ? batches.find((item) => item.classNumber === student.class) : undefined;

  if (!student) {
    return <p className="text-muted-foreground">No student profile found.</p>;
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">Your personal and academic information</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center">
              <div className="h-24 w-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold">
                {student.name.charAt(0)}
              </div>
              <h2 className="mt-4 text-lg font-semibold">{student.name}</h2>
              <p className="text-sm text-muted-foreground">Student ID: {student.id}</p>
              <div className="flex gap-2 mt-2">
                <Badge>{batch?.name || `Batch ${student.class}`}</Badge>
                <Badge variant="outline">Roll No. {student.rollNo}</Badge>
              </div>
              <Badge
                variant={student.status === 'active' ? 'default' : 'destructive'}
                className="mt-2"
              >
                {student.status === 'active' ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <User className="h-4 w-4" />
              Personal Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoRow label="Full Name" value={student.name} />
              <InfoRow label="Date of Birth" value={formatDate(student.dob)} />
              <InfoRow label="Gender" value={student.gender} />
              <InfoRow label="Blood Group" value={student.bloodGroup} />
              <InfoRow label="Category" value={student.category} />
              <InfoRow label="Religion" value={student.religion} />
              <InfoRow label="Aadhaar Reference" value={student.aadhaarRef} />
              <InfoRow label="Admission Date" value={formatDate(student.admissionDate)} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Parent / Guardian Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground mb-1">Father&apos;s Name</p>
                <p className="text-sm font-medium">{student.fatherName}</p>
              </div>
              <div className="rounded-lg border p-4">
                <p className="text-xs text-muted-foreground mb-1">Mother&apos;s Name</p>
                <p className="text-sm font-medium">{student.motherName}</p>
              </div>
              <Separator />
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{student.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{student.email}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border p-4">
              <p className="text-sm">{student.address}</p>
            </div>
            <div className="mt-4 rounded-lg bg-muted p-4">
              <h4 className="text-xs font-semibold text-muted-foreground mb-3">Academic Information</h4>
              <div className="grid gap-3 sm:grid-cols-2">
                <InfoRow label="Batch" value={batch?.name || `Batch ${student.class}`} />
                <InfoRow label="Roll Number" value={String(student.rollNo)} />
                <InfoRow label="Session" value={academicYear || '—'} />
                <InfoRow label="Email" value={student.email} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}
