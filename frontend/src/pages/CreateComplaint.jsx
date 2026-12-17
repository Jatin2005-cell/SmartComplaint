
import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Loader2,
  ImagePlus,
  X,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';
import { createComplaint } from '../services/complaints';
import { Field, SeverityBadge, StatusBadge } from '../components/ui';

const LIMITS = { title: [5, 200], description: [10, 5000] };
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function CreateComplaint() {
  const [form, setForm] = useState({
    title: '',
    description: ''
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);

  const fileRef = useRef(null);

  const errors = {};

  for (const k of ['title', 'description']) {
    const n = form[k].trim().length;
    const [min, max] = LIMITS[k];

    if (n < min) errors[k] = `Enter at least ${min} characters.`;
    else if (n > max) errors[k] = `Keep this under ${max} characters.`;
  }

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.value });

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Please upload JPG, PNG or WEBP image.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error('Image size must be under 5 MB.');
      e.target.value = '';
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview('');

    if (fileRef.current) {
      fileRef.current.value = '';
    }
  };

  const submit = async (e) => {
    e.preventDefault();

    setTouched({ title: true, description: true });

    if (busy || errors.title || errors.description) return;

    setBusy(true);

    try {
      const c = await createComplaint({
        title: form.title.trim(),
        description: form.description.trim(),
        image
      });

      setCreated(c);
      toast.success('Complaint submitted');
    } catch (err) {
      toast.error(err.userMessage || err.message);
    } finally {
      setBusy(false);
    }
  };

  if (created) {
    return (
      <div className="card mx-auto max-w-xl p-6">
        <CheckCircle2 className="h-8 w-8 text-emerald-500" />

        <h1 className="mt-3 text-xl font-semibold">
          Complaint submitted
        </h1>

        <p className="mt-1 text-sm text-slate-600">
          It was classified automatically. A person may still review
          the category and severity.
        </p>

        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-500">Category</dt>
            <dd>{created.category || '—'}</dd>
          </div>

          <div className="flex justify-between">
            <dt className="text-slate-500">Severity</dt>
            <dd><SeverityBadge severity={created.severity} /></dd>
          </div>

          <div className="flex justify-between">
            <dt className="text-slate-500">Priority score</dt>
            <dd>{created.priority_score ?? '—'}</dd>
          </div>

          <div className="flex justify-between">
            <dt className="text-slate-500">Status</dt>
            <dd><StatusBadge status={created.status} /></dd>
          </div>
        </dl>

        <div className="mt-6 flex gap-2">
          {created.id && (
            <Link to={`/complaints/${created.id}`} className="btn-primary">
              View complaint
            </Link>
          )}

          <button
            className="btn-ghost"
            onClick={() => {
              setCreated(null);
              setForm({ title: '', description: '' });
              setTouched({});
              removeImage();
            }}
          >
            Submit another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      className="card mx-auto max-w-2xl space-y-5 p-6"
    >
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">
          Submit a complaint
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Tell us what's wrong and where. More detail means a faster fix.
        </p>
      </div>

      <Field
        id="title"
        label="Title"
        error={touched.title && errors.title}
        hint="A short summary, for example Water leaking in Block C bathroom."
      >
        <input
          id="title"
          className="input"
          maxLength={LIMITS.title[1]}
          value={form.title}
          onChange={set('title')}
          onBlur={() => setTouched({ ...touched, title: true })}
          aria-invalid={Boolean(touched.title && errors.title)}
        />

        <p className="mt-1 text-right text-xs text-slate-400">
          {form.title.length}/{LIMITS.title[1]}
        </p>
      </Field>

      <Field
        id="description"
        label="Description"
        error={touched.description && errors.description}
        hint="What happened, when it started, and the exact location."
      >
        <textarea
          id="description"
          rows={7}
          className="input"
          maxLength={LIMITS.description[1]}
          value={form.description}
          onChange={set('description')}
          onBlur={() => setTouched({ ...touched, description: true })}
          aria-invalid={Boolean(touched.description && errors.description)}
        />

        <p className="mt-1 text-right text-xs text-slate-400">
          {form.description.length}/{LIMITS.description[1]}
        </p>
      </Field>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Upload Image <span className="text-slate-400">(Optional)</span>
        </label>

        {!preview ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50"
          >
            <ImagePlus className="mb-2 h-8 w-8 text-slate-400" />
            <span className="text-sm font-medium text-slate-700">
              Click to upload complaint image
            </span>
            <span className="mt-1 text-xs text-slate-500">
              JPG, PNG or WEBP · Maximum 5 MB
            </span>
          </button>
        ) : (
          <div className="relative w-fit">
            <img
              src={preview}
              alt="Complaint preview"
              className="h-48 w-auto max-w-full rounded-xl border border-slate-200 object-cover"
            />

            <button
              type="button"
              onClick={removeImage}
              className="absolute -right-2 -top-2 rounded-full bg-red-500 p-1.5 text-white shadow hover:bg-red-600"
              aria-label="Remove image"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="mt-2 text-xs text-slate-500">
              {image?.name}
            </p>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleImage}
        />
      </div>

      <button className="btn-primary" disabled={busy}>
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Upload className="h-4 w-4" />
        )}
        {busy ? 'Submitting…' : 'Submit complaint'}
      </button>
    </form>
  );
}
