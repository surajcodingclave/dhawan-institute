'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCurrentStudent } from '@/hooks/use-current-records';
import { useAssignmentsStore } from '@/lib/stores/assignments-store';
import { toast } from 'sonner';
import { ClipboardList, Clock, CheckCircle2, Upload } from 'lucide-react';

export default function StudentAssignmentsPage() {
  const student = useCurrentStudent();
  const assignments = useAssignmentsStore((s) => s.assignments);
  const submissions = useAssignmentsStore((s) => s.submissions);
  const submitAssignment = useAssignmentsStore((s) => s.submitAssignment);

  const mySubs = student ? submissions.filter((s) => s.studentId === student.id) : [];
  const forBatch = (classLabel: string) => {
    if (!student) return false;
    const num = Number(String(classLabel).split('-')[0]);
    return classLabel === String(student.class) || classLabel === `${student.class}-${student.section}` || num === student.class;
  };
  const pendingAssignments = student
    ? assignments.filter(
        (a) =>
          a.status === 'Active' &&
          forBatch(a.class) &&
          !mySubs.some((sub) => sub.assignmentId === a.id)
      )
    : [];
  const submittedAssignments = mySubs.map((sub) => ({
    sub,
    assignment: assignments.find((a) => a.id === sub.assignmentId),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Assignments</h1>
        <p className="text-muted-foreground">Track and submit your assignments</p>
      </div>

      <Tabs defaultValue="pending" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({pendingAssignments.length})
          </TabsTrigger>
          <TabsTrigger value="submitted">
            Submitted ({submittedAssignments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingAssignments.length === 0 && (
            <p className="text-sm text-muted-foreground">No pending assignments.</p>
          )}
          {pendingAssignments.map((a) => (
            <Card key={a.id}>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-lg bg-orange-100 flex items-center justify-center shrink-0">
                      <ClipboardList className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{a.title}</h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <Badge variant="outline">{a.subject}</Badge>
                        {a.createdBy && <Badge variant="secondary">{a.createdBy}</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground mt-2">{a.description}</p>
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                        <span>Max marks: {a.maxMarks}</span>
                        <span className="flex items-center gap-1 text-red-600 font-medium">
                          <Clock className="h-3 w-3" />
                          Due: {a.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button
                    className="shrink-0"
                    onClick={() => {
                      if (!student) return;
                      submitAssignment(a.id, student.id, student.name);
                      toast.success('Assignment submitted');
                    }}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    Submit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="submitted" className="space-y-4">
          {submittedAssignments.length === 0 && (
            <p className="text-sm text-muted-foreground">No submissions yet.</p>
          )}
          {submittedAssignments.map(({ sub, assignment: a }) => (
            <Card key={sub.id}>
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{a?.title ?? sub.assignmentId}</h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {a && <Badge variant="outline">{a.subject}</Badge>}
                        <Badge className="bg-green-100 text-green-800">{sub.status}</Badge>
                      </div>
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                        <span>Submitted: {sub.submittedAt}</span>
                        {sub.marks != null && a && (
                          <span className="font-medium text-foreground">Marks: {sub.marks}/{a.maxMarks}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {sub.marks != null && a && (
                    <Badge variant="outline" className="text-sm font-semibold shrink-0">
                      {sub.marks}/{a.maxMarks}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
