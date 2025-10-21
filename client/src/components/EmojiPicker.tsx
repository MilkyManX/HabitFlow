import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { emojiCategories } from '@/lib/emoji-data';

interface EmojiPickerProps {
  selected: string;
  onSelect: (emoji: string) => void;
}

export function EmojiPicker({ selected, onSelect }: EmojiPickerProps) {
  const [activeCategory, setActiveCategory] = useState(0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {emojiCategories.map((category, index) => (
          <Button
            key={category.name}
            size="sm"
            variant={activeCategory === index ? 'default' : 'outline'}
            onClick={() => setActiveCategory(index)}
            className="flex-shrink-0"
            data-testid={`button-emoji-category-${index}`}
          >
            {category.name}
          </Button>
        ))}
      </div>

      <ScrollArea className="h-48 rounded-md border p-4">
        <div className="grid grid-cols-8 gap-2">
          {emojiCategories[activeCategory].emojis.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onSelect(emoji)}
              className={`text-2xl p-2 rounded-md hover-elevate active-elevate-2 transition-all ${
                selected === emoji ? 'bg-primary/10 ring-2 ring-primary' : ''
              }`}
              data-testid={`button-emoji-${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
