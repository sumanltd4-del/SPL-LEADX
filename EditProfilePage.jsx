import { Mail, Smartphone, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { FormField } from '../../components/ui/FormField'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { updateProfile } from '../../services/api'
import { mobileSchema, validationErrors } from '../../utils/validation'
import { z } from 'zod'

const schema=z.object({full_name:z.string().trim().min(2,'Enter your full name').max(100),mobile:mobileSchema})
export default function EditProfilePage(){const {profile,user,refreshProfile}=useAuth();const toast=useToast();const [form,setForm]=useState({full_name:profile?.full_name||'',mobile:profile?.mobile||''});const [errors,setErrors]=useState({});const [saving,setSaving]=useState(false);const submit=async(event)=>{event.preventDefault();const result=schema.safeParse(form);if(!result.success)return setErrors(validationErrors(result));setSaving(true);setErrors({});try{await updateProfile(result.data);await refreshProfile();toast.success('Profile updated')}catch(error){setErrors({form:error.message})}finally{setSaving(false)}};return <div className="page-wrap max-w-2xl"><PageHeader back title="Edit profile" subtitle="Keep your contact information accurate."/><Card className="p-5 sm:p-7"><form onSubmit={submit} className="space-y-5"><FormField label="Full name" icon={UserRound} value={form.full_name} onChange={event=>setForm({...form,full_name:event.target.value})} error={errors.full_name}/><FormField label="Mobile number" icon={Smartphone} type="tel" value={form.mobile} onChange={event=>setForm({...form,mobile:event.target.value})} error={errors.mobile}/><FormField label="Email address" icon={Mail} type="email" value={user?.email||''} disabled hint="Email changes require a verified Supabase Auth flow and are managed in Security."/>{errors.form&&<p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{errors.form}</p>}<Button type="submit" size="lg" loading={saving} className="w-full sm:w-auto">Save changes</Button></form></Card></div>}
