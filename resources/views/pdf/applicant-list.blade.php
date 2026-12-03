<!DOCTYPE html>
<html lang="ms">
<head>
    <meta charset="UTF-8">
    <title>Senarai Pemohon - {{ $vacancy->vacancies_title }}</title>
    <style>
        @page { size: A4; margin: 15mm; }
        body { font-family: Arial, Helvetica, sans-serif; font-size: 12px; color: #000; }
        h1 { font-size: 16px; margin: 0 0 4px; text-transform: uppercase; }
        .meta { margin-bottom: 12px; font-size: 11px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border: 1px solid #000; padding: 6px 8px; vertical-align: middle; }
        th { background: #f0f0f0; text-align: left; }
        thead { display: table-header-group; }
        tr { page-break-inside: avoid; }
        .num { width: 30px; text-align: center; }
        .date { width: 110px; }
        .check { width: 40px; text-align: center; }
        .score { width: 60px; text-align: center; }
        .box { display: inline-block; width: 14px; height: 14px; border: 1px solid #000; }
        .name { font-weight: bold; text-transform: uppercase; }
        .ic { font-size: 11px; margin-top: 2px; }
        .empty { text-align: center; padding: 20px; }
    </style>
</head>
<body>
    <h1>Senarai Pemohon: {{ $vacancy->vacancies_title }}</h1>
    <div class="meta">
        Jumlah pemohon: {{ $applicants->count() }} &middot; Dicetak pada: {{ now()->format('d/m/Y') }}
    </div>

    <table>
        <thead>
            <tr>
                <th class="num">Bil.</th>
                <th>Nama / No. Kad Pengenalan</th>
                <th class="date">Tarikh Permohonan</th>
                @if ($showScore)
                    <th class="score">Skor AI</th>
                @endif
                <th class="check"></th>
            </tr>
        </thead>
        <tbody>
            @forelse ($applicants as $applicant)
                <tr>
                    <td class="num">{{ $loop->iteration }}</td>
                    <td>
                        <div class="name">{{ $applicant['name'] }}</div>
                        <div class="ic">{{ $applicant['ic_number'] }}</div>
                    </td>
                    <td class="date">{{ $applicant['applied_at']?->format('d/m/Y') }}</td>
                    @if ($showScore)
                        <td class="score">{{ $applicant['score'] ?? '-' }}</td>
                    @endif
                    <td class="check"><span class="box"></span></td>
                </tr>
            @empty
                <tr>
                    <td colspan="{{ $showScore ? 5 : 4 }}" class="empty">Tiada pemohon.</td>
                </tr>
            @endforelse
        </tbody>
    </table>
</body>
</html>
