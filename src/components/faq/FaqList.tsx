import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useGeoCity } from '@/hooks/useGeoCity';
import { saveFaqOverride, useFaqText } from '@/hooks/useFaqOverrides';
import { isAdminEmail } from '@/lib/admin';
import { FAQ_ITEMS, WHY_CHEAP_REPLICA, type FaqItem } from '@/data/faqs';
import { FaqRichText } from './FaqRichText';

const useAnswerSource = (item: FaqItem) => {
  const { isPortlaoise } = useGeoCity();
  if (item.id === 'why-cheap' && isPortlaoise) {
    return { key: 'why-cheap-replica:a', defaultText: WHY_CHEAP_REPLICA };
  }
  return { key: `${item.id}:a`, defaultText: item.answer };
};

interface FaqEditorProps {
  questionKey: string;
  answerKey: string;
  defaultQuestion: string;
  defaultAnswer: string;
  question: string;
  answer: string;
  onDone: () => void;
}

const FaqEditor = ({ questionKey, answerKey, defaultQuestion, defaultAnswer, question, answer, onDone }: FaqEditorProps) => {
  const { toast } = useToast();
  const [draftQuestion, setDraftQuestion] = useState(question);
  const [draftAnswer, setDraftAnswer] = useState(answer);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await saveFaqOverride(questionKey, draftQuestion, defaultQuestion);
      await saveFaqOverride(answerKey, draftAnswer, defaultAnswer);
      toast({ title: 'FAQ updated' });
      onDone();
    } catch (error) {
      console.error('Failed to save FAQ:', error);
      toast({ title: 'Could not save FAQ', description: 'Please try again.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 rounded-md border border-border bg-muted/40 p-3">
      <label className="flex flex-col gap-1 text-xs font-medium text-foreground">
        Question
        <Textarea value={draftQuestion} onChange={(e) => setDraftQuestion(e.target.value)} rows={2} className="text-sm" />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-foreground">
        Answer
        <Textarea value={draftAnswer} onChange={(e) => setDraftAnswer(e.target.value)} rows={8} className="text-sm leading-relaxed" />
      </label>
      <p className="text-xs text-muted-foreground">
        {'Add links as [text](/page) or [text](https://...). Leave a field empty to restore the original text.'}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save'}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="ml-auto"
          disabled={saving}
          onClick={() => {
            setDraftQuestion(defaultQuestion);
            setDraftAnswer(defaultAnswer);
          }}
        >
          Reset to original
        </Button>
      </div>
    </div>
  );
};

const FaqEntry = ({ item, isAdmin }: { item: FaqItem; isAdmin: boolean }) => {
  const [editing, setEditing] = useState(false);
  const questionKey = `${item.id}:q`;
  const question = useFaqText(questionKey, item.question);
  const { key: answerKey, defaultText: defaultAnswer } = useAnswerSource(item);
  const answer = useFaqText(answerKey, defaultAnswer);

  return (
    <AccordionItem value={`faq-${item.id}`} className="border-border">
      <AccordionTrigger className="text-sm md:text-base text-foreground text-left">{question}</AccordionTrigger>
      <AccordionContent className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
        {editing ? (
          <FaqEditor
            questionKey={questionKey}
            answerKey={answerKey}
            defaultQuestion={item.question}
            defaultAnswer={defaultAnswer}
            question={question}
            answer={answer}
            onDone={() => setEditing(false)}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <FaqRichText text={answer} />
            {isAdmin && (
              <Button size="sm" variant="outline" className="self-start gap-1.5" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit FAQ
              </Button>
            )}
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
};

interface FaqListProps {
  variant: 'page' | 'home';
  defaultOpenId?: string;
}

export const FaqList = ({ variant, defaultOpenId }: FaqListProps) => {
  const { user } = useAuth();
  const isAdmin = isAdminEmail(user?.email);
  const items = variant === 'home' ? FAQ_ITEMS.filter((item) => item.showOnHome) : FAQ_ITEMS;
  const defaultValue = defaultOpenId && items.some((i) => i.id === defaultOpenId) ? `faq-${defaultOpenId}` : undefined;

  return (
    <Accordion type="single" collapsible defaultValue={defaultValue} className="w-full">
      {items.map((item) => (
        <FaqEntry key={item.id} item={item} isAdmin={isAdmin} />
      ))}
    </Accordion>
  );
};
