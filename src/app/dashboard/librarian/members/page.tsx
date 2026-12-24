'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { StatCard } from '@/components/dashboard/stat-card';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useTeachersStore } from '@/lib/stores/teachers-store';
import { useLibraryStore } from '@/lib/stores/library-store';
import { Users, GraduationCap, BookOpen, Search } from 'lucide-react';

export default function LibrarianMembersPage() {
  const students = useStudentsStore((s) => s.students);
  const teachers = useTeachersStore((s) => s.teachers);
  const issuedBooks = useLibraryStore((s) => s.issuedBooks);
  const [search, setSearch] = useState('');

  const memberData = useMemo(
    () =>
      students.map((s) => {
        const issued = issuedBooks.filter((b) => b.studentId === s.id && b.status !== 'Returned').length;
        const totalIssued = issuedBooks.filter((b) => b.studentId === s.id).length;
        return {
          ...s,
          currentlyIssued: issued,
          totalIssued,
        };
      }),
    [students, issuedBooks]
  );

  const activeBorrowers = useMemo(() => {
    const ids = new Set(
      issuedBooks.filter((b) => b.status !== 'Returned').map((b) => b.studentId)
    );
    return ids.size;
  }, [issuedBooks]);

  const filtered = memberData.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.id.toLowerCase().includes(search.toLowerCase()) ||
      String(m.class).includes(search)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Library Members</h1>
        <p className="text-muted-foreground">Manage library membership records</p>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Members"
          value={students.length + teachers.length}
          change="Students & Staff"
          icon={Users}
          iconColor="text-blue-600"
          iconBg="bg-blue-100"
        />
        <StatCard
          title="Students"
          value={students.length}
          change="Active enrollments"
          icon={GraduationCap}
          iconColor="text-green-600"
          iconBg="bg-green-100"
        />
        <StatCard
          title="Staff"
          value={teachers.length}
          change="Teaching & Non-teaching"
          icon={Users}
          iconColor="text-purple-600"
          iconBg="bg-purple-100"
        />
        <StatCard
          title="Active Borrowers"
          value={activeBorrowers}
          change="Currently have books"
          icon={BookOpen}
          iconColor="text-orange-600"
          iconBg="bg-orange-100"
        />
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <CardTitle className="text-base">Members Directory</CardTitle>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, class..."
                className="pl-8"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead className="text-center">Currently Issued</TableHead>
                <TableHead className="text-center">Total Issued</TableHead>
                <TableHead className="text-center">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-mono text-xs">{member.id}</TableCell>
                  <TableCell className="font-medium">{member.name}</TableCell>
                  <TableCell>
                    {member.class}-{member.section}
                  </TableCell>
                  <TableCell className="text-center">
                    {member.currentlyIssued > 0 ? (
                      <Badge>{member.currentlyIssued}</Badge>
                    ) : (
                      <span className="text-muted-foreground">0</span>
                    )}
                  </TableCell>
                  <TableCell className="text-center">{member.totalIssued}</TableCell>
                  <TableCell className="text-center">
                    <Badge
                      variant={member.status === 'active' ? 'default' : 'secondary'}
                      className={member.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {member.status === 'active' ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
