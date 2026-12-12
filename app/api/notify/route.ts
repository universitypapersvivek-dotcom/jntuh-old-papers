import { NextResponse } from 'next/server';
function escapeHtml(text: unknown) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = process.env.9121770387:AAE5s_MMGxcuYoxwyndJD20dy04nJtYY-rM;
    const chatId = process.env.:8203053928;

    if (!token || !chatId) {
      return NextResponse.json({ ok: false }, { status: 500 });
    }

    const message =
      body.type === 'request'
        ? [
            '🙋‍♂️ <b>New Question Paper Request!</b>',
            '',
            `<b>Subject:</b> ${escapeHtml(body.subject_code)} - ${escapeHtml(body.subject_name)}`,
            `<b>Branch:</b> ${escapeHtml(body.branch)}`,
            `<b>Year &amp; Sem:</b> ${escapeHtml(body.regulation)} | Sem ${escapeHtml(body.semester)}`,
            '',
            '⏳ Visitor ki <b>24 hrs</b> lo upload avuthundhi ani chupinchabadindhi.',
          ].join('\n')
        : [
            '📄 <b>New Question Paper Uploaded!</b>',
            '',
            `<b>Subject:</b> ${escapeHtml(body.subject_code)} - ${escapeHtml(body.subject_name)}`,
            `<b>Branch:</b> ${escapeHtml(body.branch)}`,
            `<b>Year &amp; Sem:</b> ${escapeHtml(body.regulation)} | Sem ${escapeHtml(body.semester)}`,
            `<b>Exam:</b> ${escapeHtml(body.exam_year)} (${escapeHtml(body.exam_type)})`,
            '',
            `🔗 <a href="${body.file_url}">View Uploaded PDF</a>`,
            '',
            'Approve cheyadaniki Supabase → papers table lo status ni <b>approved</b> ga marchandi.',
          ].join('\n');

    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}