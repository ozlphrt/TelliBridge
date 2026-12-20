import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { clearAllData } from '../storage/db';

describe('G1 akışı: seçim → ipucu → ayrıntı ve yenileme dayanıklılığı', () => {
  beforeEach(async () => {
    await clearAllData();
  });

  it('karar öncesi ve ipucu aşamasında ortak eli ile skorlar gizli kalır, yenilemede durum korunur', async () => {
    const view = render(<App />);

    // Wait for IndexedDB hydration
    await waitFor(() => {
      expect(screen.getByText('Kararın ne olur?')).toBeInTheDocument();
    });

    // HCP toggle is off by default
    expect(screen.queryByTestId('hand-stats')).not.toBeInTheDocument();

    // Agreement drawer opens on one tap and states 3♦ is not universal
    fireEvent.click(screen.getByRole('button', { name: /Bu elde oynanan anlaşma/i }));
    expect(screen.getByText(/evrensel bir anlamı yoktur/i)).toBeInTheDocument();

    // Partner's hand and duplicate scores are NOT in DOM before submission
    expect(screen.queryByText('Kuzey — Ortağın Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('+620')).not.toBeInTheDocument();

    // Choose 4♠ + 1 reason (do not submit yet)
    fireEvent.click(screen.getByRole('radio', { name: /4 Pik/i }));
    fireEvent.click(
      screen.getByLabelText(/14 HCP ile 2♠ üst sınırındayım/i),
    );

    // Wait briefly for IndexedDB write, then simulate refresh by unmounting & remounting
    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /4 Pik/i })).toHaveAttribute('aria-checked', 'true');
    });
    view.unmount();

    const view2 = render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /4 Pik/i })).toHaveAttribute('aria-checked', 'true');
    });
    expect(
      screen.getByLabelText(/14 HCP ile 2♠ üst sınırındayım/i),
    ).toBeChecked();

    // Add second sound reason and submit
    fireEvent.click(
      screen.getByLabelText(/1♣ açışı sinek keseri vadetmez/i),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Kararımı gönder' }));

    // Hint stage: only short hint shown; partner hand & scores still hidden
    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });
    expect(screen.queryByText('Kuzey — Ortağın Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('+620')).not.toBeInTheDocument();
    expect(screen.queryByText('+600')).not.toBeInTheDocument();

    // Simulate refresh during hint stage
    view2.unmount();
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });

    // Open detailed explanation
    fireEvent.click(screen.getByRole('button', { name: 'Ayrıntıyı göster' }));
    await waitFor(() => {
      expect(screen.getByTestId('revealed-stage')).toBeInTheDocument();
    });

    // Partner hand and side-by-side comparison now visible
    expect(screen.getByText('Kuzey — Ortağın Eli (13 kart)')).toBeInTheDocument();
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('+620');
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('Deklaran: Kuzey');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('+600');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('−100');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('Deklaran: Güney');
    expect(screen.getByText(/matchpoints.*yüzdesi gösterilmemektedir/i)).toBeInTheDocument();
  });
});
