import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Index = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [error, setError] = useState(null);
  const [samples, setSamples] = useState([]);
  const [selectedSample, setSelectedSample] = useState("");
  const fileInputRef = useState(null);

  useEffect(() => {
    // Fetch available samples from backend
    const apiBase = import.meta.env.VITE_API_BASE || '';
    fetch(`${apiBase}/samples`)
      .then((res) => res.json())
      .then((data) => setSamples(data))
      .catch((err) => console.error("Failed to fetch samples:", err));
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
      setError(null);
    }
  }, []);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setError(null);
    }
  };

  const handleSampleSelect = async (value) => {
    setSelectedSample(value);
    setError(null);
    setParsedData(null);
    
    if (!value) return;

    setIsProcessing(true);
    
    try {
      const apiBase = import.meta.env.VITE_API_BASE || '';
      const response = await fetch(`${apiBase}/parse-sample`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ sample: value }),
      });

      if (!response.ok) throw new Error("Failed to parse sample");

      const data = await response.json();
      setParsedData(data);
    } catch (err) {
      setError("Unable to parse — try with HDFC, ICICI, Axis, RBL, or IDFC statements.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadSample = (sampleKey) => {
    const apiBase = import.meta.env.VITE_API_BASE || '';
    const downloadUrl = `${apiBase}/download-sample/${sampleKey}`;
    window.open(downloadUrl, '_blank');
  };

  const handleParse = async () => {
    // Open file selection dialog
    document.getElementById('file-upload')?.click();
  };

  const handleFileUploadAndParse = async (file) => {
    if (!file) return;

    setSelectedFile(file);
    setIsProcessing(true);
    setError(null);
    setParsedData(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const apiBase = import.meta.env.VITE_API_BASE || '';
      const response = await fetch(`${apiBase}/upload`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to parse file");

      const data = await response.json();
      setParsedData(data);
    } catch (err) {
      setError("Unable to parse — try with HDFC, ICICI, Axis, RBL, or IDFC statements.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 bg-gradient-to-br from-background via-background to-card pointer-events-none" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
      
      <div className="relative z-10 container mx-auto px-4 py-12 max-w-7xl">
        {/* Header with sample dropdown */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-end mb-6"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Try a sample:</span>
            <Select value={selectedSample} onValueChange={handleSampleSelect}>
              <SelectTrigger className="w-[140px] bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all text-sm">
                <SelectValue placeholder="Select bank" />
              </SelectTrigger>
              <SelectContent className="bg-card/95 backdrop-blur-md border-border/50">
                {samples.map((sample) => {
                  const sampleKey = typeof sample === 'string' ? sample : sample.key;
                  const sampleName = typeof sample === 'string' ? sample.toUpperCase() : sample.name;
                  return (
                    <SelectItem key={sampleKey} value={sampleKey} className="text-sm">
                      {sampleName}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {selectedSample && (
              <Button
                onClick={() => handleDownloadSample(selectedSample)}
                variant="outline"
                size="sm"
                className="bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all"
                title="Download sample PDF"
              >
                <Download className="w-4 h-4" />
              </Button>
            )}
          </div>
        </motion.div>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-cyan-purple bg-clip-text text-transparent">
            Credit Card Statement Parser
          </h1>
          <p className="text-base md:text-lg text-muted-foreground max-w-3xl mx-auto">
            Upload any statement PDF — we'll detect the bank and extract your data.
          </p>
        </motion.div>

        {/* Upload Zone */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mb-10"
        >
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`
              relative border-2 border-dashed rounded-2xl p-8 transition-all duration-300
              ${isDragging 
                ? 'border-primary bg-primary/5' 
                : 'border-border/50 bg-card/30 backdrop-blur-sm hover:border-primary/50'
              }
            `}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUploadAndParse(file);
              }}
              className="absolute inset-0 opacity-0 cursor-pointer"
              id="file-upload"
            />
            
            <motion.div 
              animate={isDragging ? { scale: 1.05 } : { scale: 1 }}
              className="text-center"
            >
              <motion.div
                animate={isDragging ? { rotate: 360 } : { rotate: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-block mb-4"
              >
                <div className="w-16 h-16 mx-auto bg-gradient-cyan-purple rounded-2xl flex items-center justify-center">
                  <Upload className="w-8 h-8 text-background" />
                </div>
              </motion.div>
              
              <h3 className="text-lg font-semibold mb-2 text-foreground">
                {selectedFile ? selectedFile.name : "Drop your PDF here"}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                or click to browse
              </p>
              
              <Button
                onClick={handleParse}
                disabled={isProcessing}
                className="bg-gradient-cyan-purple text-background font-semibold px-6 py-5 text-base rounded-xl hover:opacity-90 transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Parsing...
                  </>
                ) : (
                  "Parse Statement"
                )}
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Processing State */}
        <AnimatePresence>
          {isProcessing && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center mb-10"
            >
              <div className="inline-flex items-center gap-2 px-5 py-3 bg-card/50 backdrop-blur-sm rounded-2xl border border-border/50">
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
                <span className="text-base text-foreground">Parsing your statement</span>
                <motion.span
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-primary"
                >
                  ...
                </motion.span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="mb-10 text-center"
            >
              <div className="inline-block px-5 py-3 bg-destructive/10 border border-destructive/50 rounded-2xl backdrop-blur-sm">
                <p className="text-destructive text-base">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Output Section */}
        <AnimatePresence>
          {parsedData && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              className="grid md:grid-cols-2 gap-5 mb-10"
            >
              {/* JSON Summary */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card/50 backdrop-blur-md rounded-2xl border border-border/50 p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-semibold text-foreground">JSON Summary</h3>
                </div>
                <pre className="bg-muted/30 rounded-xl p-3 overflow-auto max-h-[500px] text-xs text-foreground">
                  {JSON.stringify(parsedData.summary || parsedData, null, 2)}
                </pre>
              </motion.div>

              {/* CSV Transactions */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card/50 backdrop-blur-md rounded-2xl border border-border/50 p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-secondary" />
                  <h3 className="text-lg font-semibold text-foreground">CSV Transactions</h3>
                </div>
                <div className="overflow-auto max-h-[500px] rounded-xl border border-border/30">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-muted/50 backdrop-blur-sm">
                      <tr className="border-b border-border/30">
                        {parsedData.transactions?.[0] && 
                          Object.keys(parsedData.transactions[0]).map((key) => (
                            <th key={key} className="px-3 py-2 text-left font-semibold text-foreground">
                              {key}
                            </th>
                          ))
                        }
                      </tr>
                    </thead>
                    <tbody>
                      {parsedData.transactions?.map((row, idx) => (
                        <motion.tr
                          key={idx}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="border-b border-border/20 hover:bg-muted/20 transition-colors"
                        >
                          {Object.values(row).map((cell, cellIdx) => (
                            <td key={cellIdx} className="px-3 py-2 text-muted-foreground">
                              {String(cell)}
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center pt-10 border-t border-border/30"
        >
          <p className="text-sm text-muted-foreground hover:text-foreground transition-colors cursor-default">
            © 2025 Credit Card Parser • Built with Flask + React
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default Index;
