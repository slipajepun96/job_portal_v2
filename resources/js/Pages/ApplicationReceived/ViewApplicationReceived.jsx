import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import Alert from '@/Components/Alert';
import { ChevronLeft } from 'lucide-react';
import ApplicationDetail from './Partials/ApplicationDetail';

export default function ViewApplicationReceived({ application, success, error }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                        aria-label="Kembali"
                    >
                        <ChevronLeft className="h-6 w-6" />
                    </button>
                    <h2>Maklumat Pemohon</h2>
                </div>
            }
        >
            <Head title="Maklumat Pemohon" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6 lg:px-8">
                    {success && <Alert key={success} type="success" message={success} />}
                    {error && <Alert key={error} type="error" message={error} />}
                    <ApplicationDetail application={application} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
