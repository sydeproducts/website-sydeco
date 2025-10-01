"use client";

import { Poppins } from "next/font/google";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { useTranslations } from 'next-intl';

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});


export default function NewsletterSection() {
  const t = useTranslations();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear status when user starts typing
    if (submitStatus !== 'idle') {
      setSubmitStatus('idle');
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    setErrorMessage('');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setSubmitStatus('success');
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: ""
        });
      } else {
        const errorData = await response.json();
        setSubmitStatus('error');
        setErrorMessage(errorData.error || 'Failed to send message. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
      setErrorMessage(t('contactForm.networkError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-8 lg:px-16 xl:px-24">
        <div className="grid lg:grid-cols-2 gap-16 items-start">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h2 className={`${poppins.className} text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight`}>
                {t('contactForm.title').split('\n').map((line, index) => (
                  <span key={index}>
                    {line}
                    {index < t('contactForm.title').split('\n').length - 1 && <br />}
                  </span>
                ))}
              </h2>
            </div>
          </div>

          {/* Right Content - Contact Form */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-white">
                {t('contactForm.formTitle').split('\n').map((line, index) => (
                  <span key={index}>
                    {line}
                    {index < t('contactForm.formTitle').split('\n').length - 1 && <br />}
                  </span>
                ))}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Success Message */}
                {submitStatus === 'success' && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                      <p className="text-green-800 dark:text-green-200 font-medium">
                        {t('contactForm.successMessage')}
                      </p>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {submitStatus === 'error' && (
                  <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                      <p className="text-red-800 dark:text-red-200 font-medium">
                        {errorMessage || t('contactForm.errorMessage')}
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    type="text"
                    name="name"
                    placeholder={t('contactForm.namePlaceholder')}
                    value={formData.name}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="py-6 text-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-500 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                  />
                  <Input
                    type="email"
                    name="email"
                    placeholder={t('contactForm.emailPlaceholder')}
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="py-6 text-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-500 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    required
                  />
                </div>
                
                <Input
                  type="text"
                  name="subject"
                  placeholder={t('contactForm.subjectPlaceholder')}
                  value={formData.subject}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="py-6 text-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-500 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                />

                <textarea
                  name="message"
                  placeholder={t('contactForm.messagePlaceholder')}
                  value={formData.message}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  rows={4}
                  className="w-full py-6 px-4 text-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-500 rounded-xl resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                  required
                />

                <Button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="flex items-center justify-center space-x-2">
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>{t('contactForm.sendingMessage')}</span>
                      </>
                    ) : (
                      <>
                        <span>{t('contactForm.submitButton')}</span>
                        <Send className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </span>
                </Button>
              </form>
            </div>
          </div>
        </div>

        {/* Large Background Text */}
        <div className="mt-20 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className={`${poppins.className} text-4xl lg:text-6xl xl:text-[8rem] font-bold text-gray-200 dark:text-gray-800/30 select-none leading-none tracking-wider`}>
              CYBERSECURITY
            </h1>
          </div>
          
          {/* Overlay content */}
          <div className="relative z-10 py-16">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center space-x-2 text-gray-600 dark:text-gray-400">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm">{t('contactForm.tagline')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
