import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import DataTable from '@/Components/DataTable';
import { Link, router } from '@inertiajs/react';
import { Button } from '@/Components/ui/button';
import Alert from '@/Components/Alert';
import { useState, useEffect} from 'react';
// import ApplicationIndex from './Application/ApplicationIndex';
import ViewApplicationReceived from './ViewApplicationReceived';
import ApplicationDelete from './Partials/ApplicationDelete';
import VacancyAiSummary from './Partials/VacancyAiSummary';
import { Eye, Loader2, Paperclip, Printer } from 'lucide-react';
import ApplicationDetail from './Partials/ApplicationDetail';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/Components/ui/sheet';
import { ChevronLeft } from 'lucide-react';

export default function ApplicationReceivedIndex({applications, vacancies, vacancy, success, error, backRoute, selectedApplication}) {

    // The drawer is driven by ?application=<id> so that comment / AI review redirects keep it open.
    const [drawerId, setDrawerId] = useState(selectedApplication?.id ?? null);
    const [shownApplication, setShownApplication] = useState(selectedApplication ?? null);
    useEffect(() => {
        if (selectedApplication) setShownApplication(selectedApplication);
    }, [selectedApplication]);

    const setApplicationParam = (id) => {
        const url = new URL(window.location.href);
        id ? url.searchParams.set('application', id) : url.searchParams.delete('application');
        router.get(url.pathname + url.search, {}, {
            preserveState: true,
            preserveScroll: true,
            only: ['selectedApplication'],
        });
    };

    const openApplication = (id) => {
        setDrawerId(id);
        setApplicationParam(id);
    };

    const closeApplication = () => {
        setDrawerId(null);
        setApplicationParam(null);
    };

    const drawerLoading = drawerId && shownApplication?.id !== drawerId;
    const drawerSnapshot = shownApplication
        ? (typeof shownApplication.application_snapshot === 'string'
            ? JSON.parse(shownApplication.application_snapshot)
            : shownApplication.application_snapshot)
        : null;

    const vacancyTitle = ''

function getVacancyTitle(vacancy_uuid)
{
    const vacancy = vacancies.find(v=> v.id === vacancy_uuid)
    return vacancy? vacancy.vacancies_title:'Ralat';

    // console.log(vacancyTitle);
}

// console.log(applications);
    const columns = [
        {
            Header: 'Nama Kerja Kosong',
            accessor: [],
            Cell: ({ row }) => {
                const dataSnapshot = JSON.parse(row.application_snapshot);
                return (
                    <div className="flex flex-col">
                        
                        <div className='font-semibold'>{dataSnapshot.name}</div>
                        <div className='text-sm tabular-nums text-muted-foreground'>{row.candidate_nric}</div>
                    </div>
                );
            },
        },

        {
            Header: 'Jawatan',
            accessor: [],
            Cell: ({ row }) => (
                <div className="flex items-center space-x-2">
                    <div>{getVacancyTitle(row.vacancy_uuid)}</div> 
                </div>
            ),

        },

        {
            Header: 'Tarikh Hantar',
            accessor: ['created_at'],
            Cell: ({ row }) => (
                <div className="flex flex-col">
                    <div className='tabular-nums text-muted-foreground'>{formatDateTime(row.created_at)}</div> 
                </div>
            ),

        },

        {
            Header: 'Tindakan',
            accessor: 'actions',
            Cell: ({ row }) => {
                 const dataSnapshot = JSON.parse(row.application_snapshot);
                return (
                <div className="flex w-44 flex-col gap-2 [&>*]:w-full [&>*]:justify-start">
                    <Button size="sm" onClick={() => openApplication(row.id)}>
                        <Eye /> Papar
                    </Button>

                    <Button asChild size="sm" variant="outline">
                        <a href={route('applicationPdf', row.id)} target='_blank' rel='noreferrer'>
                            <Printer /> Cetak
                        </a>
                    </Button>

                    {Object.keys(dataSnapshot.resume).length > 0 && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                                e.preventDefault();
                                window.location.href = route('application.downloadAttachment', { id: row.id });
                            }}
                        >
                            <Paperclip /> Lampiran
                        </Button>
                    )}


                    <ApplicationDelete applications={row}/>
                </div>)
            }
            
        },
    ];

    const [successMessage, setSuccessMessage] = useState(false);
    // const displaySuccessMessage = () => {
    // if (success) {
    //     setSuccessMessage(true);
    // }}
    useEffect(() => {
        if (success) {
            setSuccessMessage(true);
            // optional: hide after a few seconds
            // setTimeout(() => setSuccessMessage(false), 3000);
        }
    }, [success]);

    const formatDateTime = (dateTimeString) => {
        if (!dateTimeString) return '-';
        const date = new Date(dateTimeString);
        
        // Convert to UTC+8
        
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        
        return `${day}/${month}/${year}`;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    {backRoute && (
                    <Link
                        href={route(backRoute)}
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                        <ChevronLeft className="h-6 w-6" />
                    </Link>)}
                    <div>
                        <h2>Senarai Permohonan</h2>
                        {vacancy && <p className="mt-1 text-sm text-muted-foreground">{vacancy.vacancies_title}</p>}
                    </div>
                </div>
            }
        >
            <Head title="Senarai Permohonan" />
            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    {vacancy && <VacancyAiSummary vacancy={vacancy} applicationCount={applications.length} onViewApplication={openApplication} />}
                    <div className="rounded-xl border border-border bg-card text-card-foreground shadow-sm">
                        <div className="p-6">
                            {successMessage && !drawerId && (
                                <div className="mb-4">
                                    <Alert key={success} type="success" message={success} />
                                </div>

                            )}

                            <DataTable columns={columns} data={applications} />
                        </div>
                    </div>
                </div>
            </div>

            <Sheet open={!!drawerId} onOpenChange={(open) => !open && closeApplication()}>
                <SheetContent className="sm:max-w-5xl">
                    <SheetHeader>
                        <SheetTitle>{drawerLoading ? 'Memuatkan…' : drawerSnapshot?.name ?? 'Maklumat Pemohon'}</SheetTitle>
                        <SheetDescription>
                            {drawerLoading ? '\u00a0' : `${shownApplication?.candidate_nric ?? ''} · ${shownApplication?.vacancy?.vacancies_title ?? ''}`}
                        </SheetDescription>
                        {!drawerLoading && shownApplication && (
                            <div className="mt-2 flex flex-wrap gap-2">
                                <Button asChild size="sm" variant="outline">
                                    <a href={route('applicationPdf', shownApplication.id)} target="_blank" rel="noreferrer">
                                        <Printer /> Cetak
                                    </a>
                                </Button>
                                {drawerSnapshot?.resume && Object.keys(drawerSnapshot.resume).length > 0 && (
                                    <Button asChild size="sm" variant="outline">
                                        <a href={route('application.downloadAttachment', { id: shownApplication.id })}>
                                            <Paperclip /> Lampiran
                                        </a>
                                    </Button>
                                )}
                            </div>
                        )}
                    </SheetHeader>
                    <div className="flex-1 space-y-4 overflow-y-auto bg-muted/40 p-6">
                        {drawerLoading ? (
                            <div className="flex justify-center py-16 text-muted-foreground">
                                <Loader2 className="h-6 w-6 animate-spin" />
                            </div>
                        ) : shownApplication && (
                            <>
                                {success && <Alert key={success} type="success" message={success} />}
                                {error && <Alert key={error} type="error" message={error} />}
                                <ApplicationDetail application={shownApplication} />
                            </>
                        )}
                    </div>
                </SheetContent>
            </Sheet>
        </AuthenticatedLayout>
    );   
}
