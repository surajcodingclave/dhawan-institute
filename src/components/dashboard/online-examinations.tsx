'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuthStore } from '@/lib/store';
import { useStudentsStore } from '@/lib/stores/students-store';
import { useOnlineExamsStore, type MCQ, type Attempt, type OnlineExam } from '@/lib/stores/online-exams-store';
import { useAcademicStore } from '@/lib/stores/academic-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Plus, CheckCircle2, Clock, Copy, Upload, Trash2 } from 'lucide-react';

const blankQuestion = (): MCQ => ({ id: crypto.randomUUID(), text: '', options: ['', '', '', ''], correct: 0 });
const initialDetails = { title: '', instructions: '', classNumber: 11, section: '', start: '', end: '', template: 'Detailed' as 'Detailed' | 'Classic', marks: 4 };
const fieldStyle = 'w-full rounded-lg border bg-white px-3 py-2 text-sm';

function Scorecard({ attempt, exam, review = false }: { attempt: Attempt; exam: OnlineExam; review?: boolean }) {
  return <Card className={exam.template === 'Classic' ? 'border-slate-300' : 'border-indigo-200 bg-indigo-50/40'}><CardContent className="space-y-4 pt-5">
    <div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{exam.title}</h3><p className="text-sm text-slate-500">{attempt.studentName} · {new Date(attempt.submittedAt).toLocaleString()}</p></div><strong className="text-2xl text-indigo-700">{attempt.score} / {attempt.maximum}</strong></div>
    <div className="flex gap-4 text-sm"><span className="text-green-700">{attempt.correct} correct</span><span className="text-red-600">{attempt.wrong} wrong</span><span>{attempt.skipped} skipped</span></div>
    {exam.template === 'Detailed' && <p className="text-sm">Accuracy: {Math.round(attempt.correct / exam.questions.length * 100)}% · {exam.questions.length} questions · {exam.marks} marks each</p>}
    {review && <details><summary className="cursor-pointer font-medium text-indigo-700">Review answers</summary><div className="mt-4 space-y-3">{exam.questions.map((q, index) => <div key={q.id} className="rounded-lg border bg-white p-3"><p className="font-medium">{index + 1}. {q.text}</p><p className={attempt.answers[q.id] === q.correct ? 'text-green-700 text-sm' : 'text-red-600 text-sm'}>Your answer: {q.options[attempt.answers[q.id]] ?? 'Skipped'}</p><p className="text-sm text-green-700">Correct answer: {q.options[q.correct]}</p></div>)}</div></details>}
  </CardContent></Card>;
}

export default function OnlineExaminations() {
  const user = useAuthStore((s) => s.user);
  const students = useStudentsStore((s) => s.students);
  const batches = useAcademicStore((s) => s.classes);
  const { exams, attempts, schedule, submit } = useOnlineExamsStore();
  const [now, setNow] = useState(0);
  const [creating, setCreating] = useState(false);
  const [step, setStep] = useState(1);
  const [details, setDetails] = useState(initialDetails);
  const [questions, setQuestions] = useState<MCQ[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [confirm, setConfirm] = useState(false);
  const [linkedExam, setLinkedExam] = useState<string | null>(null);
  useEffect(() => { setLinkedExam(new URLSearchParams(window.location.search).get('exam')); }, []);
  useEffect(() => { setNow(Date.now()); const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const manager = user?.role === 'admin' || user?.role === 'teacher';
  const student = students.find((s) => s.id === user?.studentId);
  const studentBatch = student ? batches.find((b) => b.classNumber === student.class && b.sections.includes(student.section)) : undefined;
  const instituteExams = exams.filter((e) => !!user?.instituteId && e.instituteId === user.instituteId);
  const eligible = instituteExams.filter((e) => student?.status === 'active' && studentBatch && e.classNumber === studentBatch.classNumber && (!e.section || e.section === student.section));
  const test = eligible.find((e) => e.id === active);
  const visibleAttempts = attempts.filter((a) => instituteExams.some((e) => e.id === a.examId) && (manager || (user?.role === 'student' ? a.studentId === user.studentId : user?.role === 'parent' && !!user.familyId && students.some((s) => s.id === a.studentId && s.familyId === user.familyId))));
  const updateQuestion = (id: string, patch: Partial<MCQ>) => setQuestions((items) => items.map((q) => q.id === id ? { ...q, ...patch } : q));
  const submitTest = () => { if (!test) return; try { submit(test.id, answers); setActive(null); setConfirm(false); toast.success('Test submitted. Your scorecard is ready.'); } catch (error) { toast.error((error as Error).message); setConfirm(false); } };
  const next = () => { if (!details.title.trim() || !details.start || !details.end || Date.parse(details.start) >= Date.parse(details.end) || Date.parse(details.end) <= Date.now() || details.classNumber < 1 || details.marks <= 0) { toast.error('Complete exam details and choose a valid future time window.'); return; } setStep(2); };

  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-blue-950 to-indigo-700 p-6 text-white"><div><h1 className="text-2xl font-bold">Online Examinations</h1><p className="mt-1 text-blue-100">{manager ? 'Build MCQ tests, schedule batches and track performance.' : user?.role === 'parent' ? 'Your children’s online test scorecards.' : `Tests scheduled for ${studentBatch?.name ?? 'your batch'} appear here.`}</p></div>{manager && <Button onClick={() => { setCreating(!creating); setStep(1); }}><Plus className="mr-2 h-4 w-4" />{creating ? 'Close editor' : 'Create test'}</Button>}</header>
    {manager && creating && <Card><CardContent className="pt-6 space-y-5"><p className="text-sm font-semibold text-indigo-600">Step {step} of 2 · {step === 1 ? 'Exam details & scorecard' : 'Questions & scheduling'}</p>
      {step === 1 ? <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="exam-title">Exam title</Label><Input id="exam-title" value={details.title} onChange={(e) => setDetails({ ...details, title: e.target.value })} /></div>
        <div><Label htmlFor="exam-template">Scorecard template</Label><select id="exam-template" className={fieldStyle} value={details.template} onChange={(e) => setDetails({ ...details, template: e.target.value as 'Classic' | 'Detailed' })}><option>Detailed</option><option>Classic</option></select><p className="mt-1 text-xs text-slate-500">{details.template === 'Detailed' ? 'Indigo scorecard with accuracy and question breakdown.' : 'Simple scorecard with marks and correct/wrong counts.'}</p></div>
        <div><Label htmlFor="exam-class">Eligible class</Label><Input id="exam-class" type="number" min="1" value={details.classNumber} onChange={(e) => setDetails({ ...details, classNumber: Number(e.target.value) })} /></div>
        <div><Label htmlFor="exam-section">Section (blank = all)</Label><Input id="exam-section" value={details.section} onChange={(e) => setDetails({ ...details, section: e.target.value.toUpperCase().trim() })} /></div>
        <div><Label htmlFor="exam-start">Starts at (local time)</Label><Input id="exam-start" type="datetime-local" value={details.start} onChange={(e) => setDetails({ ...details, start: e.target.value })} /></div>
        <div><Label htmlFor="exam-end">Ends at (local time)</Label><Input id="exam-end" type="datetime-local" value={details.end} onChange={(e) => setDetails({ ...details, end: e.target.value })} /></div>
        <div><Label htmlFor="exam-marks">Marks per correct answer</Label><Input id="exam-marks" type="number" min="1" value={details.marks} onChange={(e) => setDetails({ ...details, marks: Number(e.target.value) })} /><p className="text-xs text-slate-500">Wrong and skipped answers receive zero marks.</p></div>
        <div><Label htmlFor="exam-instructions">Instructions</Label><Textarea id="exam-instructions" value={details.instructions} onChange={(e) => setDetails({ ...details, instructions: e.target.value })} /></div>
        <Button onClick={next}>Next: Add questions</Button>
      </div> : <div className="space-y-4">
        <div className="rounded-xl bg-indigo-50 p-4 text-sm">{details.title} · Class {details.classNumber} {details.section} · {questions.length} questions · {questions.length * details.marks} marks</div>
        <Label htmlFor="exam-upload" className="flex items-center gap-2"><Upload className="h-4 w-4" />Import questions (JSON)</Label><Input id="exam-upload" type="file" accept=".json,application/json" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; try { if (file.size > 1000000) throw new Error('File must be under 1 MB.'); const rows: unknown = JSON.parse(await file.text()); if (!Array.isArray(rows) || !rows.length || rows.length > 200) throw new Error('Upload 1–200 questions.'); const imported: MCQ[] = rows.map((row) => { if (typeof row.text !== 'string' || !row.text.trim() || !Array.isArray(row.options) || row.options.length !== 4 || row.options.some((o: unknown) => typeof o !== 'string' || !o.trim()) || !Number.isInteger(row.correct) || row.correct < 0 || row.correct > 3) throw new Error('Invalid question format.'); return { id: crypto.randomUUID(), text: row.text, options: row.options, correct: row.correct }; }); setQuestions((previous) => [...previous, ...imported]); toast.success('Questions imported'); } catch (error) { toast.error((error as Error).message); } event.target.value = ''; }} />
        <p className="text-xs text-slate-500">Format: <code>{'[{"text":"2 + 2?","options":["1","2","3","4"],"correct":3}]'}</code> · Correct index: 0–3.</p>
        {questions.map((q, index) => <section key={q.id} className="rounded-xl border p-4 space-y-3"><div className="flex justify-between"><Label htmlFor={`question-${q.id}`}>Question {index + 1}</Label><Button variant="ghost" size="sm" aria-label={`Remove question ${index + 1}`} onClick={() => setQuestions(questions.filter((item) => item.id !== q.id))}><Trash2 className="h-4 w-4" /></Button></div><Textarea id={`question-${q.id}`} value={q.text} onChange={(e) => updateQuestion(q.id, { text: e.target.value })} /><div className="grid gap-3 sm:grid-cols-2">{q.options.map((option, optionIndex) => <div key={optionIndex}><Label htmlFor={`${q.id}-${optionIndex}`}>Option {String.fromCharCode(65 + optionIndex)}</Label><Input id={`${q.id}-${optionIndex}`} value={option} onChange={(e) => updateQuestion(q.id, { options: q.options.map((o, i) => i === optionIndex ? e.target.value : o) })} /></div>)}</div><Label htmlFor={`correct-${q.id}`}>Correct answer</Label><select id={`correct-${q.id}`} className={fieldStyle} value={q.correct} onChange={(e) => updateQuestion(q.id, { correct: Number(e.target.value) })}>{q.options.map((_, i) => <option key={i} value={i}>Option {String.fromCharCode(65 + i)}</option>)}</select></section>)}
        <div className="flex flex-wrap gap-3"><Button variant="outline" onClick={() => setStep(1)}>Back</Button><Button variant="outline" onClick={() => setQuestions([...questions, blankQuestion()])}>Add question</Button><Button disabled={!questions.length} onClick={() => { try { schedule({ ...details, start: new Date(details.start).toISOString(), end: new Date(details.end).toISOString(), questions }); setCreating(false); setDetails(initialDetails); setQuestions([]); toast.success('Exam scheduled. Eligible students can find its link in Online Examinations.'); } catch (error) { toast.error((error as Error).message); } }}>Schedule test</Button></div>
      </div>}
    </CardContent></Card>}
    {user?.role === 'student' && !student && <p className="rounded-lg border p-4">Your login must be linked to an active student record to take tests. Contact your institute admin.</p>}
    {linkedExam && user?.role === 'student' && <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-sm">{eligible.some((exam) => exam.id === linkedExam) ? 'Your linked test is available below. Check its schedule, then select Start test.' : 'This test is unavailable for your account. Only students in its scheduled institute, class and section can participate.'}</div>}
    {!test && user?.role !== 'parent' && <div className="grid gap-4 md:grid-cols-2">{(manager ? instituteExams : eligible).map((exam) => {
      const done = attempts.some((a) => a.examId === exam.id && a.studentId === user?.studentId);
      const status = now < Date.parse(exam.start) ? 'Upcoming' : now > Date.parse(exam.end) ? 'Ended' : 'Live';
      return <Card key={exam.id}><CardContent className="pt-5 space-y-3"><span className="text-xs font-semibold text-indigo-700">{status} · Class {exam.classNumber} {exam.section}</span><h2 className="font-semibold text-lg">{exam.title}</h2><p className="text-sm text-slate-500">{exam.questions.length} MCQs · {exam.questions.length * exam.marks} marks</p><p className="text-sm"><Clock className="inline h-4 w-4 mr-1" />{new Date(exam.start).toLocaleString()} – {new Date(exam.end).toLocaleString()}</p><p className="text-sm whitespace-pre-wrap">{exam.instructions}</p>{manager ? <Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(`${location.origin}/dashboard/student/online-exams?exam=${exam.id}`); toast.success('Student test link copied'); } catch { toast.error('Unable to copy link.'); } }}><Copy className="mr-2 h-4 w-4" />Copy student link</Button> : <Button disabled={done || status !== 'Live'} onClick={() => { setActive(exam.id); setAnswers({}); }}>{done ? 'Submitted' : status === 'Live' ? 'Start test' : status}</Button>}</CardContent></Card>;
    })}</div>}
    {test && <Card><CardContent className="pt-6 space-y-5"><h2 className="text-xl font-bold">{test.title}</h2><p role="status" className="font-medium text-indigo-700">{now > Date.parse(test.end) ? 'Exam ended. Submission is closed.' : `${Math.max(0, Math.ceil((Date.parse(test.end) - now) / 60000))} minutes remaining`} · {Object.keys(answers).length}/{test.questions.length} answered</p>{test.questions.map((q, index) => <fieldset key={q.id} disabled={now > Date.parse(test.end)} className="rounded-xl border p-4 space-y-3"><legend className="px-2 font-medium">{index + 1}. {q.text}</legend>{q.options.map((option, i) => <label key={i} className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer ${answers[q.id] === i ? 'border-indigo-500 bg-indigo-50' : 'hover:bg-slate-50'}`}><input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => setAnswers({ ...answers, [q.id]: i })} />{String.fromCharCode(65 + i)}. {option}</label>)}</fieldset>)}<Button disabled={now > Date.parse(test.end)} onClick={() => setConfirm(true)}>Submit test</Button><Button variant="outline" onClick={() => { if (window.confirm('Leave this test? Your unsaved answers will be lost.')) setActive(null); }}>Leave test</Button></CardContent></Card>}
    <section className="space-y-4"><h2 className="flex items-center gap-2 font-semibold text-lg"><CheckCircle2 className="h-5 w-5 text-indigo-600" />Scorecards</h2>{!visibleAttempts.length && <p className="rounded-xl border border-dashed p-6 text-sm text-slate-500">Scorecards appear here after students submit their tests.</p>}{visibleAttempts.map((attempt) => <Scorecard key={attempt.id} attempt={attempt} exam={instituteExams.find((e) => e.id === attempt.examId)!} review={manager || user?.role === 'student'} />)}</section>
    <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent><DialogHeader><DialogTitle>Submit your answers?</DialogTitle><DialogDescription>You answered {Object.keys(answers).length} of {test?.questions.length} questions. You can submit only once. Unanswered questions receive zero marks.</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setConfirm(false)}>Keep answering</Button><Button onClick={submitTest}>Confirm submission</Button></DialogFooter></DialogContent></Dialog>
  </div>;
}
