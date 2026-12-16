import { type StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { getExampleReview } from '../getExampleReview';
import { MailSortingPreview } from '../MailSortingPreview';
import { useMailSorting } from '../useMailSorting';

const LiveInbox = () => {
  const status = { available: true, automatic: true, undoCount: 4 };
  const review = { ...getExampleReview(), previewId: 'live' };
  const controls = useMailSorting(status);
  return <MailSortingPreview controls={controls} review={review} />;
};
export default { component: LiveInbox };

export const Narrow: StoryObj = {
  play: async ({ canvas, canvasElement }) => {
    await document.fonts.ready;
    const message = document.createRange();
    message.selectNodeContents(canvas.getByRole('status'));
    const count = canvas.getByText(/Sorted messages · 4/);
    for (const width of [320, 360, 375, 390]) {
      canvasElement.style.width = width + 'px';
      const top = count.getBoundingClientRect().top;
      await expect(message.getBoundingClientRect().bottom).toBeLessThan(top);
      await expect(message.getClientRects().length).toBeLessThanOrEqual(3);
    }
  },
};
