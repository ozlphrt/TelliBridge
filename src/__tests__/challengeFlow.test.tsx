import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { clearAllData } from '../storage/db';

describe('Ana ekran ve G1 akışı: seçim → ipucu → ayrıntı + tekrar kuyruğu', () => {
  beforeEach(async () => {
    window.location.hash = '';
    await clearAllData();
  });

  it('ana ekran 3 konuyu ve 9 senaryoyu listeler; G1 akışı ve yenileme dayanıklılığı çalışır', async () => {
    const view = render(<App />);

    // Home screen renders all 3 topics and 9 scenario cards
    await waitFor(() => {
      expect(screen.getByText('Konu seç')).toBeInTheDocument();
    });
    expect(screen.getByText('Zon')).toBeInTheDocument();
    expect(screen.getByText('Küçük şilem')).toBeInTheDocument();
    expect(screen.getByText('Büyük şilem')).toBeInTheDocument();
    for (const code of ['G1', 'G2a', 'G2b', 'G3', 'S1', 'S2', 'S3', 'B1a', 'B1b']) {
      expect(screen.getByTestId(`scenario-card-${code}`)).toBeInTheDocument();
    }

    // Open G1
    fireEvent.click(screen.getByTestId('scenario-card-G1'));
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
    fireEvent.click(screen.getByLabelText(/14 HCP ile 2♠ üst sınırındayım/i));

    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /4 Pik/i })).toHaveAttribute('aria-checked', 'true');
    });
    view.unmount();

    // Simulate refresh inside #G1
    const view2 = render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /4 Pik/i })).toHaveAttribute('aria-checked', 'true');
    });
    expect(screen.getByLabelText(/14 HCP ile 2♠ üst sınırındayım/i)).toBeChecked();

    // Add second sound reason and submit
    fireEvent.click(screen.getByLabelText(/1♣ açışı sinek keseri vadetmez/i));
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

    expect(screen.getByText('Kuzey — Ortağın Eli (13 kart)')).toBeInTheDocument();
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('+620');
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('Deklaran: Kuzey');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('+600');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('−100');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('Deklaran: Güney');
    expect(screen.getByText(/matchpoints.*yüzdesi gösterilmemektedir/i)).toBeInTheDocument();
  });

  it('doğru çağrı + yanlış gerekçe senaryoyu tekrar kuyruğuna ekler', async () => {
    window.location.hash = 'G1';
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Kararın ne olur?')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('radio', { name: /4 Pik/i }));
    fireEvent.click(screen.getByLabelText(/kesin uzun renk löveleri/i));
    fireEvent.click(screen.getByRole('button', { name: 'Kararımı gönder' }));
    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ayrıntıyı göster' }));
    await waitFor(() => {
      expect(screen.getByTestId('revealed-stage')).toBeInTheDocument();
    });
    expect(screen.getByText(/Tekrar kuyruğu/i)).toBeInTheDocument();

    // Go back to Home screen and verify review tile is active
    fireEvent.click(screen.getByRole('button', { name: '← Ana ekran' }));
    await waitFor(() => {
      expect(screen.getByText(/Tekrar et → G1/i)).toBeInTheDocument();
    });
  });
});
