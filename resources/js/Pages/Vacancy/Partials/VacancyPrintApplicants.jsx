import { useMemo, useState } from 'react';
import axios from 'axios';
import { Printer } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Checkbox } from '@/Components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/Components/ui/dialog';

const SORTS = {
    date_asc: { label: 'Tarikh permohonan (terawal)', compare: (a, b) => a.applied_at_ts - b.applied_at_ts },
    date_desc: { label: 'Tarikh permohonan (terkini)', compare: (a, b) => b.applied_at_ts - a.applied_at_ts },
    // Unscored applicants go last, then by application date.
    score_desc: {
        label: 'Skor AI (tertinggi)',
        compare: (a, b) => (b.score ?? -1) - (a.score ?? -1) || a.applied_at_ts - b.applied_at_ts,
    },
};

export default function VacancyPrintApplicants({ vacancy }) {
    const [open, setOpen] = useState(false);
    const [applicants, setApplicants] = useState([]);
    const [selected, setSelected] = useState(new Set());
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [sort, setSort] = useState('date_asc');

    const sorted = useMemo(() => [...applicants].sort(SORTS[sort].compare), [applicants, sort]);
    const hasScores = applicants.some((a) => a.score != null);

    const handleOpenChange = (isOpen) => {
        setOpen(isOpen);
        if (!isOpen) return;

        setLoading(true);
        setError(null);
        axios
            .get(route('vacancy.applicantList', vacancy.id))
            .then(({ data }) => {
                setApplicants(data);
                setSelected(new Set(data.map((a) => a.id)));
            })
            .catch(() => setError('Gagal memuatkan senarai pemohon.'))
            .finally(() => setLoading(false));
    };

    const allSelected = applicants.length > 0 && selected.size === applicants.length;
    const someSelected = selected.size > 0 && !allSelected;

    const toggleAll = (checked) => {
        setSelected(checked ? new Set(applicants.map((a) => a.id)) : new Set());
    };

    const toggleOne = (id, checked) => {
        setSelected((prev) => {
            const next = new Set(prev);
            checked ? next.add(id) : next.delete(id);
            return next;
        });
    };

    const handlePrint = () => {
        // Print in the order shown, not the click order.
        const ids = sorted.filter((a) => selected.has(a.id)).map((a) => a.id);
        const params = { id: vacancy.id, ids };
        if (sort === 'score_desc') params.show_score = 1;
        window.open(route('vacancy.applicantListPdf', params), '_blank', 'noreferrer');
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                    <Printer /> Senarai Pemohon
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>Cetak Senarai Pemohon</DialogTitle>
                    <DialogDescription>
                        Pilih pemohon yang ingin dicetak untuk {vacancy.vacancies_title}.
                    </DialogDescription>
                </DialogHeader>

                {loading && <p className="py-6 text-center text-sm text-muted-foreground">Memuatkan...</p>}
                {error && <p className="py-6 text-center text-sm text-destructive">{error}</p>}
                {!loading && !error && applicants.length === 0 && (
                    <p className="py-6 text-center text-sm text-muted-foreground">Tiada pemohon.</p>
                )}

                {!loading && !error && applicants.length > 0 && (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-sm text-muted-foreground">Susun mengikut</span>
                            <Select value={sort} onValueChange={setSort}>
                                <SelectTrigger className="w-60">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(SORTS).map(([key, s]) => (
                                        <SelectItem key={key} value={key} disabled={key === 'score_desc' && !hasScores}>
                                            {s.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <label className="flex items-center gap-3 border-b pb-2 text-sm font-medium">
                            <Checkbox
                                checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                                onCheckedChange={(c) => toggleAll(c === true)}
                            />
                            Pilih semua ({selected.size}/{applicants.length})
                        </label>
                        <div className="max-h-80 space-y-1 overflow-y-auto">
                            {sorted.map((a, i) => (
                                <label
                                    key={a.id}
                                    className="flex cursor-pointer items-center gap-3 rounded px-1 py-1.5 text-sm hover:bg-muted"
                                >
                                    <Checkbox
                                        checked={selected.has(a.id)}
                                        onCheckedChange={(c) => toggleOne(a.id, c === true)}
                                    />
                                    <span className="w-6 text-muted-foreground tabular-nums">{i + 1}.</span>
                                    <span className="flex-1">
                                        <span className="block font-medium uppercase">{a.name}</span>
                                        <span className="block text-xs text-muted-foreground">{a.ic_number}</span>
                                    </span>
                                    {hasScores && (
                                        <span className="w-14 text-right text-xs font-semibold tabular-nums">
                                            {a.score != null ? `${a.score}/100` : '-'}
                                        </span>
                                    )}
                                    <span className="text-xs text-muted-foreground tabular-nums">{a.applied_at}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Batal
                    </Button>
                    <Button onClick={handlePrint} disabled={loading || selected.size === 0}>
                        <Printer /> Cetak ({selected.size})
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
