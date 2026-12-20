import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { clearAllData } from '../storage/db';

describe('Ana ekran ve revize G1 akışı: yalnız 3SA / 4♠ → ipucu → ayrıntı + tekrar kuyruğu', () => {
  beforeEach(async () => {
    window.location.hash = '';
    await clearAllData();
  });

  it('ana ekran 3 konuyu ve 9 senaryoyu listeler; G1 yalnız 3SA ve 4♠ sunar, çözüm öncesi gizlidir', async () => {
    const view = render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Konu seç')).toBeInTheDocument();
    });
    for (const code of ['G1', 'G2a', 'G2b', 'G3', 'S1', 'S2', 'S3', 'B1a', 'B1b']) {
      expect(screen.getByTestId(`scenario-card-${code}`)).toBeInTheDocument();
    }

    // Open G1
    fireEvent.click(screen.getByTestId('scenario-card-G1'));
    await waitFor(() => {
      expect(screen.getByText('Kararın?')).toBeInTheDocument();
    });

    // Exactly 2 radio options: 3SA and 4♠ (no 3♠, no Pass)
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(screen.getByRole('radio', { name: /3 Sanzatu/i })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /4 Pik/i })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: /3 Pik/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: /Pas/i })).not.toBeInTheDocument();

    // HCP toggle is off by default
    expect(screen.queryByTestId('hand-stats')).not.toBeInTheDocument();

    // Agreement drawer opens and states exercise assumption (not universal)
    fireEvent.click(screen.getByRole('button', { name: /Bu elde oynanan anlaşma/i }));
    expect(screen.getByText(/evrensel bir anlamı yoktur/i)).toBeInTheDocument();

    // Partner & defender hands and scores are NOT in DOM before submission
    expect(screen.queryByText('Kuzey — Ortağın Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('Batı (Rakip)')).not.toBeInTheDocument();
    expect(screen.queryByText('Doğu (Rakip)')).not.toBeInTheDocument();
    expect(screen.queryByText('+620')).not.toBeInTheDocument();

    // Choose 4♠ + 1 reason (do not submit yet)
    fireEvent.click(screen.getByRole('radio', { name: /4 Pik/i }));
    fireEvent.click(screen.getByLabelText(/♠K1084/i));

    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /4 Pik/i })).toHaveAttribute('aria-checked', 'true');
    });
    view.unmount();

    // Simulate refresh inside #G1
    const view2 = render(<App />);
    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /4 Pik/i })).toHaveAttribute('aria-checked', 'true');
    });
    expect(screen.getByLabelText(/♠K1084/i)).toBeChecked();

    // Add second core reason and submit
    fireEvent.click(screen.getByLabelText(/♣Q83 Batı atağına kırılgan/i));
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    // Hint stage: card-specific short hint shown; partner/defender hands & scores still hidden
    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });
    expect(screen.getByTestId('hint-stage')).toHaveTextContent('♣Q83');
    expect(screen.queryByText('Kuzey — Ortağın Eli (13 kart)')).not.toBeInTheDocument();
    expect(screen.queryByText('Batı (Rakip)')).not.toBeInTheDocument();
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

    expect(screen.getByTestId('post-answer-disclaimer')).toHaveTextContent('g1-deal-v1');
    expect(screen.getByText('Kuzey — Ortağın Eli (13 kart)')).toBeInTheDocument();
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('+620');
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('Deklaran: Kuzey');
    expect(screen.getByTestId('comparison-4S')).toHaveTextContent('♠2');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('+600');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('−100');
    expect(screen.getByTestId('comparison-3NT')).toHaveTextContent('Deklaran: Güney');
    expect(screen.getByTestId('scoring-illustration')).toHaveTextContent('+630');
    expect(screen.getByTestId('scoring-illustration')).toHaveTextContent('+620');
    expect(screen.getByTestId('scoring-illustration')).toHaveTextContent('+140');
    expect(screen.getByText(/matchpoints.*yüzdesi gösterilmez/i)).toBeInTheDocument();
  });

  it('doğru çağrı + yanlış gerekçe senaryoyu tekrar kuyruğuna ekler', async () => {
    window.location.hash = 'G1';
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText('Kararın?')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('radio', { name: /4 Pik/i }));
    fireEvent.click(screen.getByLabelText(/yürüyen karo ve keser/i));
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));
    await waitFor(() => {
      expect(screen.getByTestId('hint-stage')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ayrıntıyı göster' }));
    await waitFor(() => {
      expect(screen.getByTestId('revealed-stage')).toBeInTheDocument();
    });
    expect(screen.getByText(/Tekrar kuyruğu/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '← Ana ekran' }));
    await waitFor(() => {
      expect(screen.getByText(/Tekrar et → G1/i)).toBeInTheDocument();
    });
  });
});
