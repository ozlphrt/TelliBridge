import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { clearAllData } from '../storage/db';

describe('G1 iki aşamalı teklif akışı ve eş el (Deal A & Deal B)', () => {
  beforeEach(async () => {
    window.location.hash = '';
    await clearAllData();
  });

  it('Açıcı 3SA → Cevapçı (Kuzey) perspektif değişimi, gizlilik, yenileme ve çözüm sonrası iki el', async () => {
    const view = render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Konu seç')).toBeInTheDocument();
    });
    for (const code of ['G1', 'G2a', 'G2b', 'G3', 'S1', 'S2', 'S3', 'B1a', 'B1b']) {
      expect(screen.getByTestId(`scenario-card-${code}`)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByTestId('scenario-card-G1'));
    await waitFor(() => {
      expect(screen.getByTestId('opener-stage')).toBeInTheDocument();
    });

    // Stage 1: ONLY 3SA and 4S; partner/defender cards & scores hidden
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.getByRole('radio', { name: /3 Sanzatu/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /4 Pik/i })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: /3 Pik/i })).not.toBeInTheDocument();
    expect(screen.queryByText('Güney — Açıcının Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('Kuzey — Ortağın Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('+620')).not.toBeInTheDocument();

    // Opener chooses 3NT + 2 core reasons → advances to Responder perspective (North)
    fireEvent.click(screen.getByRole('radio', { name: /3 Sanzatu/i }));
    fireEvent.click(screen.getByLabelText(/4-4-2-3 dengeli 14 HCP/i));
    fireEvent.click(screen.getByLabelText(/1♣ keser vermez/i));
    fireEvent.click(screen.getByRole('button', { name: /3SA teklif et ve Kuzey’e geç/i }));

    await waitFor(() => {
      expect(screen.getByTestId('responder-stage')).toBeInTheDocument();
    });

    // Verify zero-leak: North's hand shown, South's hand & opener's cards absent!
    expect(screen.getByTestId('perspective-banner')).toHaveTextContent('Kuzey');
    expect(screen.getByText('Kuzey — Senin Elin (13 kart)')).toBeInTheDocument();
    expect(screen.queryByText('Güney — Senin Elin (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('Güney — Açıcının Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText(/♣863/)).not.toBeInTheDocument();
    expect(screen.queryByText('+620')).not.toBeInTheDocument();

    // Refresh preserves Responder perspective
    view.unmount();
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId('responder-stage')).toBeInTheDocument();
    });
    expect(screen.getByText('Kuzey — Senin Elin (13 kart)')).toBeInTheDocument();

    // Responder chooses 4♠ + 1 reason (radio!)
    fireEvent.click(screen.getByRole('radio', { name: /4 Pik/i }));
    fireEvent.click(screen.getByLabelText(/♠AQJ2 güçlü/i));
    fireEvent.click(screen.getByRole('button', { name: 'Son kararı gönder' }));

    // Hint stage: strictly no South hand or scores
    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });
    expect(screen.queryByText('Güney — Açıcının Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('+620')).not.toBeInTheDocument();

    // Reveal stage: both hands, fixed deal ID g1-deal-primary-v2, +620 vs -100, +630 illustration
    fireEvent.click(screen.getByRole('button', { name: 'Ayrıntıyı göster' }));
    await waitFor(() => {
      expect(screen.getByTestId('revealed-stage')).toBeInTheDocument();
    });
    expect(screen.getByTestId('post-answer-disclaimer')).toHaveTextContent('g1-deal-primary-v2');
    expect(screen.getByText('Güney — Açıcının Eli (13 kart)')).toBeInTheDocument();
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('+620');
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('Deklaran: Kuzey');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('−100');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('Deklaran: Güney');
    expect(screen.getByTestId('scoring-illustration')).toHaveTextContent('+630');

    // Switch to paired Deal B (Pass 3NT)
    fireEvent.click(screen.getByTestId('g1-variant-switch-btn'));
    await waitFor(() => {
      expect(screen.getByTestId('responder-stage')).toBeInTheDocument();
    });
    expect(screen.getByText(/Deal B/i)).toBeInTheDocument();

    // Deal B: Responder picks Pass + solid club stopper rationale
    fireEvent.click(screen.getByRole('radio', { name: /^Pas$/i }));
    fireEvent.click(screen.getByLabelText(/♣AKQ ile sinek kontrolü/i));
    fireEvent.click(screen.getByRole('button', { name: 'Son kararı gönder' }));
    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ayrıntıyı göster' }));
    await waitFor(() => {
      expect(screen.getByTestId('revealed-stage')).toBeInTheDocument();
    });
    expect(screen.getByTestId('post-answer-disclaimer')).toHaveTextContent('g1-deal-pass3nt-v1');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('+600');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('+630');
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('−100');
  });

  it('Açıcı 4♠ dalı ihaleyi bitirir, gizli eli saklar ve “3SA dalını dene” sunar', async () => {
    window.location.hash = 'G1';
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId('opener-stage')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('radio', { name: /4 Pik/i }));
    fireEvent.click(screen.getByLabelText(/4-4 pik uyumu ve ♣863/i));
    fireEvent.click(screen.getByRole('button', { name: '4♠ ile gönder' }));

    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });
    expect(screen.queryByTestId('responder-stage')).not.toBeInTheDocument();
    expect(screen.queryByText(/Ortağın Eli/i)).not.toBeInTheDocument();

    // Try the 3NT branch directly from hint stage
    fireEvent.click(screen.getByRole('button', { name: '3SA dalını dene' }));
    await waitFor(() => {
      expect(screen.getByTestId('responder-stage')).toBeInTheDocument();
    });
    expect(screen.getByText('Kuzey — Senin Elin (13 kart)')).toBeInTheDocument();
    expect(screen.queryByText('Güney — Senin Elin (13 kart)')).not.toBeInTheDocument();
  });
});
