'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useAcademicStore } from '@/lib/stores/academic-store';
import type { AcademicSubject } from '@/data/academic-config';
import { Plus, BookOpen, Layers, GraduationCap } from 'lucide-react';

export default function AcademicConfigPage() {
  const classes = useAcademicStore((s) => s.classes);
  const subjects = useAcademicStore((s) => s.subjects);
  const grading = useAcademicStore((s) => s.grading);
  const addClass = useAcademicStore((s) => s.addClass);
  const addSubject = useAcademicStore((s) => s.addSubject);

  const [classOpen, setClassOpen] = useState(false);
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [className, setClassName] = useState('');
  const [classNumber, setClassNumber] = useState('');
  const [classSections, setClassSections] = useState('A, B');
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectType, setSubjectType] = useState<AcademicSubject['type']>('Core');
  const [subjectClasses, setSubjectClasses] = useState('1-12');

  const uniqueSections = useMemo(() => {
    const set = new Set<string>();
    classes.forEach((c) => c.sections.forEach((s) => set.add(s)));
    return Array.from(set).sort();
  }, [classes]);

  const handleAddClass = () => {
    const num = Number(classNumber);
    if (!className.trim() || !num) {
      toast.error('Class name and number are required.');
      return;
    }
    const sections = classSections
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    addClass({
      name: className.trim(),
      classNumber: num,
      sections: sections.length ? sections : ['A'],
    });
    toast.success(`Added ${className.trim()}`);
    setClassOpen(false);
    setClassName('');
    setClassNumber('');
    setClassSections('A, B');
  };

  const handleAddSubject = () => {
    if (!subjectName.trim() || !subjectCode.trim()) {
      toast.error('Subject name and code are required.');
      return;
    }
    addSubject({
      name: subjectName.trim(),
      code: subjectCode.trim().toUpperCase(),
      type: subjectType,
      classes: subjectClasses.trim() || '1-12',
    });
    toast.success(`Added ${subjectName.trim()}`);
    setSubjectOpen(false);
    setSubjectName('');
    setSubjectCode('');
    setSubjectType('Core');
    setSubjectClasses('1-12');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Academic Configuration</h1>
        <p className="text-muted-foreground">Manage classes, sections, subjects, and grading</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Classes
            </CardTitle>
            <Button
              size="sm"
              onClick={() => {
                setClassName(`Class ${classes.length + 1}`);
                setClassNumber(String(classes.length + 1));
                setClassOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add Class
            </Button>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {classes.map((cls) => (
                <Badge key={cls.id} variant="secondary" className="px-4 py-2 text-sm font-medium bg-blue-50 text-blue-700">
                  {cls.name}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Sections
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {uniqueSections.map((section) => (
                <Badge key={section} variant="secondary" className="px-4 py-2 text-sm font-medium bg-green-50 text-green-700">
                  Section {section}
                </Badge>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Sections listed from configured classes. Section C is typically used for Classes 6-10.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Subjects
          </CardTitle>
          <Button size="sm" onClick={() => setSubjectOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Subject
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Classes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.map((subject) => (
                <TableRow key={subject.id}>
                  <TableCell className="font-medium">{subject.name}</TableCell>
                  <TableCell className="text-muted-foreground">{subject.code}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={subject.type === 'Core' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-700'}>
                      {subject.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{subject.classes}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">CBSE Grading Scale</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Grade</TableHead>
                <TableHead>Marks Range</TableHead>
                <TableHead>Grade Point</TableHead>
                <TableHead>Remark</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {grading.map((grade) => (
                <TableRow key={grade.id}>
                  <TableCell>
                    <Badge variant="secondary" className="font-bold">{grade.grade}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{grade.range}</TableCell>
                  <TableCell>{grade.gp}</TableCell>
                  <TableCell className="text-muted-foreground">{grade.remark}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={classOpen} onOpenChange={setClassOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Class</DialogTitle>
            <DialogDescription>Create a class with section codes.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="cls-name">Class Name</Label>
              <Input id="cls-name" value={className} onChange={(e) => setClassName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cls-num">Class Number</Label>
              <Input id="cls-num" type="number" value={classNumber} onChange={(e) => setClassNumber(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cls-sec">Sections (comma-separated)</Label>
              <Input id="cls-sec" value={classSections} onChange={(e) => setClassSections(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClassOpen(false)}>Cancel</Button>
            <Button onClick={handleAddClass}>Add Class</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={subjectOpen} onOpenChange={setSubjectOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Subject</DialogTitle>
            <DialogDescription>Set subject code, type, and class range.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="sub-name">Subject Name</Label>
              <Input id="sub-name" value={subjectName} onChange={(e) => setSubjectName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sub-code">Code</Label>
              <Input id="sub-code" value={subjectCode} onChange={(e) => setSubjectCode(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={subjectType} onValueChange={(v) => v && setSubjectType(v as AcademicSubject['type'])}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Core">Core</SelectItem>
                  <SelectItem value="Elective">Elective</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sub-classes">Classes</Label>
              <Input id="sub-classes" value={subjectClasses} onChange={(e) => setSubjectClasses(e.target.value)} placeholder="e.g. 1-12" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubjectOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSubject}>Add Subject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
