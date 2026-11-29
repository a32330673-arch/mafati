import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export async function exportExpensesPDF({
  expenses = [],
  summary = {},
  settings = {},
  t = {},
}) {
  const isAr = settings.language !== 'en';
  const dir = isAr ? 'rtl' : 'ltr';
  const currency = settings.currency || 'EGP';
  const nowStr = new Date().toLocaleDateString(isAr ? 'ar-EG' : 'en-US');

  const rowsHtml =
    expenses.length > 0
      ? expenses
          .map((item, idx) => {
            const catLabel =
              item.category && t.categories && t.categories[item.category]
                ? t.categories[item.category]
                : isAr
                ? 'عام'
                : 'General';
            const dateLabel = item.date
              ? new Date(item.date).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')
              : '-';
            const descLabel =
              item.description && item.description.trim()
                ? item.description.trim()
                : isAr
                ? 'مصروف'
                : 'Expense';

            return `
              <tr>
                <td>${idx + 1}</td>
                <td>${descLabel}</td>
                <td>${catLabel}</td>
                <td>${dateLabel}</td>
                <td class="amount">-${Number(item.amount || 0).toLocaleString()} ${currency}</td>
              </tr>
            `;
          })
          .join('')
      : `
        <tr>
          <td colspan="5" style="text-align:center; padding:18px; color:#64748B;">
            ${t.noTransactions || (isAr ? 'لا توجد مصروفات مسجلة' : 'No expenses recorded')}
          </td>
        </tr>
      `;

  const html = `
    <!DOCTYPE html>
    <html lang="${isAr ? 'ar' : 'en'}" dir="${dir}">
    <head>
      <meta charset="UTF-8" />
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: #F8FAFC;
          color: #101827;
          margin: 0;
          padding: 24px;
        }
        .header {
          background: #101827;
          color: #F8FAFC;
          padding: 20px 24px;
          border-radius: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 4px solid #16A675;
        }
        .brand {
          font-size: 24px;
          font-weight: 800;
          letter-spacing: 0.5px;
        }
        .brand span {
          color: #16A675;
        }
        .meta {
          font-size: 12px;
          color: #CBD5E1;
          text-align: ${isAr ? 'left' : 'right'};
        }
        .cards {
          display: flex;
          gap: 12px;
          margin-bottom: 22px;
        }
        .card {
          flex: 1;
          background: #FFFFFF;
          border: 1px solid #E8EDF2;
          border-radius: 12px;
          padding: 14px;
        }
        .card-title {
          font-size: 12px;
          color: #64748B;
          margin-bottom: 6px;
        }
        .card-val {
          font-size: 17px;
          font-weight: 700;
          color: #101827;
        }
        .emerald {
          color: #16A675;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          background: #FFFFFF;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #E8EDF2;
        }
        th {
          background: #E8EDF2;
          color: #101827;
          font-size: 12px;
          font-weight: 700;
          padding: 11px 10px;
          text-align: ${isAr ? 'right' : 'left'};
        }
        td {
          padding: 10px;
          font-size: 12.5px;
          border-bottom: 1px solid #F1F5F9;
          text-align: ${isAr ? 'right' : 'left'};
        }
        .amount {
          font-weight: 700;
          color: #DC2626;
          white-space: nowrap;
        }
        .footer {
          margin-top: 18px;
          font-size: 11px;
          color: #64748B;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">MAFATI <span>• مفاتي</span></div>
        <div class="meta">
          <div>${isAr ? 'كشف حساب المصروفات' : 'Expenses Statement'}</div>
          <div>${nowStr}</div>
        </div>
      </div>

      <div class="cards">
        <div class="card">
          <div class="card-title">${t.monthlyBudget || (isAr ? 'إجمالي الميزانية' : 'Total Budget')}</div>
          <div class="card-val">${Number(summary.totalAvailable || 0).toLocaleString()} ${currency}</div>
        </div>
        <div class="card">
          <div class="card-title">${t.totalExpenses || (isAr ? 'إجمالي المصروفات' : 'Total Expenses')}</div>
          <div class="card-val">${Number(summary.totalSpent || 0).toLocaleString()} ${currency}</div>
        </div>
        <div class="card">
          <div class="card-title">${t.remaining || (isAr ? 'المبلغ المتبقي' : 'Remaining')}</div>
          <div class="card-val emerald">${Number(summary.remaining || 0).toLocaleString()} ${currency}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>${isAr ? 'البيان' : 'Description'}</th>
            <th>${isAr ? 'النوع' : 'Category'}</th>
            <th>${isAr ? 'التاريخ' : 'Date'}</th>
            <th>${t.amount || (isAr ? 'المبلغ' : 'Amount')}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="footer">
        MAFATI — ${isAr ? 'تطبيق إدارة الأموال والمصاريف الشخصية' : 'Personal Finance & Expense Manager'}
      </div>
    </body>
    </html>
  `;

  const { uri } = await Print.printToFileAsync({ html });
  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: isAr ? 'مشاركة كشف حساب مفاتي PDF' : 'Share MAFATI PDF Statement',
      UTI: 'com.adobe.pdf',
    });
  }
  return uri;
}
