import { format, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import type { HabitWithProgress } from '@shared/schema';
import { calculateOverallStats } from './overall-stats-utils';

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function exportToCSV(habits: HabitWithProgress[]) {
  const csvRows: string[] = [];
  
  csvRows.push('Привычка,Категория,Тип цели,Дата,Значение,Заметка');

  habits.forEach(habit => {
    if (habit.completions && habit.completions.length > 0) {
      habit.completions
        .filter(c => c.value > 0)
        .forEach(completion => {
          const row = [
            `"${habit.title.replace(/"/g, '""')}"`,
            `"${habit.category.replace(/"/g, '""')}"`,
            habit.goalType,
            completion.date,
            completion.value,
            `"${(completion.note || '').replace(/"/g, '""')}"`,
          ].join(',');
          csvRows.push(row);
        });
    }
  });

  const csvContent = csvRows.join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `habits_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function generateMonthlyReport(habits: HabitWithProgress[]) {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const monthName = format(now, 'LLLL yyyy');
  
  const stats = calculateOverallStats(habits);
  
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const monthDatesSet = new Set(monthDays.map(d => format(d, 'yyyy-MM-dd')));

  const habitReports = habits
    .filter(h => !h.archived)
    .map(habit => {
      const completions = habit.completions || [];
      const monthCompletions = completions.filter(c => 
        monthDatesSet.has(c.date) && c.value > 0
      );
      
      const completionRate = monthCompletions.length > 0
        ? Math.round((monthCompletions.length / monthDays.length) * 100)
        : 0;

      return {
        title: habit.title,
        category: habit.category,
        completions: monthCompletions.length,
        rate: completionRate,
      };
    })
    .sort((a, b) => b.completions - a.completions);

  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Отчет по привычкам - ${monthName}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          padding: 40px;
          line-height: 1.6;
          color: #1a1a1a;
        }
        
        .header {
          text-align: center;
          margin-bottom: 40px;
          padding-bottom: 20px;
          border-bottom: 3px solid #3b82f6;
        }
        
        h1 {
          font-size: 32px;
          margin-bottom: 10px;
          color: #1a1a1a;
        }
        
        .subtitle {
          font-size: 18px;
          color: #6b7280;
        }
        
        .summary {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 40px;
        }
        
        .metric {
          padding: 20px;
          background: #f3f4f6;
          border-radius: 8px;
          text-align: center;
        }
        
        .metric-label {
          font-size: 14px;
          color: #6b7280;
          margin-bottom: 8px;
        }
        
        .metric-value {
          font-size: 32px;
          font-weight: bold;
          color: #1a1a1a;
        }
        
        .section {
          margin-bottom: 30px;
        }
        
        h2 {
          font-size: 24px;
          margin-bottom: 20px;
          color: #1a1a1a;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        
        th, td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #e5e7eb;
        }
        
        th {
          background: #f9fafb;
          font-weight: 600;
          color: #374151;
        }
        
        tr:hover {
          background: #f9fafb;
        }
        
        .category-badge {
          display: inline-block;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          background: #e0e7ff;
          color: #3730a3;
        }
        
        .footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
          text-align: center;
          color: #6b7280;
          font-size: 14px;
        }
        
        @media print {
          body {
            padding: 20px;
          }
          
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Отчет по привычкам</h1>
        <p class="subtitle">${monthName}</p>
      </div>

      <div class="summary">
        <div class="metric">
          <div class="metric-label">Всего привычек</div>
          <div class="metric-value">${stats.activeHabits}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Выполнений</div>
          <div class="metric-value">${stats.totalCompletionsThisMonth}</div>
        </div>
        <div class="metric">
          <div class="metric-label">Процент выполнения</div>
          <div class="metric-value">${Math.round(stats.averageCompletionRate)}%</div>
        </div>
        <div class="metric">
          <div class="metric-label">Текущая серия</div>
          <div class="metric-value">${stats.currentStreak}</div>
        </div>
      </div>

      <div class="section">
        <h2>Детализация по привычкам</h2>
        <table>
          <thead>
            <tr>
              <th>Привычка</th>
              <th>Категория</th>
              <th>Выполнений</th>
              <th>Процент</th>
            </tr>
          </thead>
          <tbody>
            ${habitReports.map(habit => `
              <tr>
                <td><strong>${escapeHtml(habit.title)}</strong></td>
                <td><span class="category-badge">${escapeHtml(habit.category)}</span></td>
                <td>${habit.completions} / ${monthDays.length}</td>
                <td>${habit.rate}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      ${stats.topHabits.length > 0 ? `
        <div class="section">
          <h2>Топ-3 привычки</h2>
          <table>
            <thead>
              <tr>
                <th>Привычка</th>
                <th>Текущая серия</th>
                <th>Процент выполнения</th>
              </tr>
            </thead>
            <tbody>
              ${stats.topHabits.map(habit => `
                <tr>
                  <td><strong>${escapeHtml(habit.title)}</strong></td>
                  <td>${habit.currentStreak} дней</td>
                  <td>${Math.round(habit.completionRate)}%</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}

      <div class="footer">
        <p>Сгенерировано ${format(new Date(), 'dd.MM.yyyy HH:mm')}</p>
        <p style="margin-top: 20px; display: none;" class="no-print">
          <button onclick="window.print()" style="padding: 10px 20px; background: #3b82f6; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 16px;">
            Печать / Сохранить как PDF
          </button>
        </p>
      </div>
    </body>
    </html>
  `;

  printWindow.document.write(html);
  printWindow.document.close();
  
  setTimeout(() => {
    printWindow.print();
  }, 250);
}
