'use client';
import { useActionState } from 'react';
import { setSectionTeacherAction } from '@/app/school/actions';

type State = { error?: string; ok?: string };
/** The teacher of a section, changed right in the list: choosing a name saves it. */
export default function TeacherPick({ sectionId, label, value, teachers }: { sectionId: number; label: string; value: number | null; teachers: { id: number; name: string }[] }) {
  const [s, run, wait] = useActionState<State, FormData>(setSectionTeacherAction, {});
  return (
    <form action={run} className="tpick"><input type="hidden" name="sectionId" value={sectionId} />
      <select key={value ?? 0} className={'input' + (value ? '' : ' none')} name="teacherId" defaultValue={value ?? ''} aria-label={`Teacher of ${label}`} disabled={wait} onChange={e => e.currentTarget.form!.requestSubmit()}><option value="">No teacher yet</option>{teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
      <span className="small" role="status">{wait ? 'Saving…' : s.error ?? (s.ok ? 'Saved ✓' : '')}</span></form>
  );
}
