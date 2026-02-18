import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useCases } from "@/hooks/useCases";
import { useToast } from "@/hooks/use-toast";

const FloatingField = ({
  name,
  label,
  type = "text",
  required = false,
  component = "input",
  value,
  onChange,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  component?: "input" | "textarea";
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}) => {
  const isActive = value.length > 0;

  return (
    <div className="relative">
      {component === "textarea" ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          rows={3}
          className="w-full px-4 pt-5 pb-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200 resize-none"
        />
      ) : (
        <input
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          required={required}
          className="w-full px-4 pt-5 pb-2 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
        />
      )}
      <label className={`floating-label ${isActive ? "active" : ""} text-sm`}>
        {label}
      </label>
    </div>
  );
};

const AddCase = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { createCase, isCreating } = useCases();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    title: "",
    caseNumber: "",
    court: "",
    priority: "Medium" as 'Low' | 'Medium' | 'High' | 'Urgent',
    type: "Civil",
    description: "",
    petitioner: "",
    respondent: "",
    filingDate: new Date().toISOString().split('T')[0],
    isUrgent: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const target = e.target;
    const value = target.type === "checkbox" ? (target as HTMLInputElement).checked : target.value;
    setForm({ ...form, [target.name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createCase({
        case_number: form.caseNumber,
        title: form.title,
        type: form.type,
        court: form.court,
        petitioner: form.petitioner,
        respondent: form.respondent,
        description: form.description,
        filing_date: form.filingDate,
        priority: form.isUrgent ? 'Urgent' : form.priority,
      });
      
      setSubmitted(true);
      toast({
        title: "Success!",
        description: "Case has been filed successfully.",
      });
      
      setTimeout(() => {
        navigate('/cases');
      }, 2000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to file case. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-3xl mx-auto space-y-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add New Case</h1>
          <p className="text-sm text-muted-foreground mt-1">File a new case into the न्यायFlow system</p>
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="glass-card rounded-xl p-12 text-center space-y-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto"
              >
                <CheckCircle className="w-10 h-10 text-green-600" />
              </motion.div>
              <h2 className="text-xl font-bold text-foreground">Case Filed Successfully!</h2>
              <p className="text-sm text-muted-foreground">Your case has been registered in the न्यायFlow system.</p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card rounded-xl p-8 space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FloatingField name="title" label="Case Title *" required value={form.title} onChange={handleChange} />
                <FloatingField name="caseNumber" label="Case Number *" required value={form.caseNumber} onChange={handleChange} />
                <FloatingField name="petitioner" label="Petitioner Name *" required value={form.petitioner} onChange={handleChange} />
                <FloatingField name="respondent" label="Respondent Name *" required value={form.respondent} onChange={handleChange} />
                <FloatingField name="filingDate" label="Filing Date" type="date" value={form.filingDate} onChange={handleChange} />
                <div className="relative">
                  <select
                    name="court"
                    value={form.court}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
                  >
                    <option value="">Select Court</option>
                    <option value="Supreme Court">Supreme Court</option>
                    <option value="High Court">High Court</option>
                    <option value="District Court">District Court</option>
                    <option value="Family Court">Family Court</option>
                    <option value="Labour Court">Labour Court</option>
                  </select>
                </div>
                <div className="relative">
                  <select
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>
                </div>
                <div className="relative">
                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all duration-200"
                  >
                    <option value="Civil">Civil</option>
                    <option value="Criminal">Criminal</option>
                    <option value="Family">Family</option>
                    <option value="Labour">Labour</option>
                    <option value="Tax">Tax</option>
                  </select>
                </div>
              </div>

              <FloatingField name="description" label="Case Description" component="textarea" value={form.description} onChange={handleChange} />

              {/* Urgent toggle */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, isUrgent: !form.isUrgent })}
                  className={`relative w-12 h-6 rounded-full transition-colors duration-300 ${
                    form.isUrgent ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <motion.div
                    animate={{ x: form.isUrgent ? 24 : 2 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-card shadow-sm"
                  />
                </button>
                <span className="text-sm font-medium text-foreground">Mark as Urgent</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg btn-saffron text-sm font-semibold transition-all duration-300"
              >
                File Case
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </DashboardLayout>
  );
};

export default AddCase;
