"use client";

import { FormEvent, useEffect, useState } from "react";
import Header from "@/components/header";

type JobAgent = {
  id: string;
  name: string;
  roleTarget: string;
  locationPreference: string;
  prompt: string;
  resumeFileName: string;
  jobsApplied: number;
  createdAt: string;
};

type DeployAgentForm = {
  name: string;
  roleTarget: string;
  locationPreference: string;
  prompt: string;
};

type DashboardTab = "overview" | "thoughts" | "applications";

const AGENT_STORAGE_KEY = "slurpy.activeAgent";

const emptyFormState: DeployAgentForm = {
  name: "",
  roleTarget: "",
  locationPreference: "",
  prompt: "",
};

export default function DashboardPage() {
  const [agent, setAgent] = useState<JobAgent | null>(null);
  const [formData, setFormData] = useState<DeployAgentForm>(emptyFormState);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");

  useEffect(() => {
    const savedAgent = window.localStorage.getItem(AGENT_STORAGE_KEY);
    if (savedAgent) {
      try {
        const parsedAgent = JSON.parse(savedAgent) as Partial<JobAgent>;
        setAgent({
          id: parsedAgent.id ?? `agent-${Date.now()}`,
          name: parsedAgent.name ?? "Active Agent",
          roleTarget: parsedAgent.roleTarget ?? "Not set",
          locationPreference: parsedAgent.locationPreference ?? "Not set",
          prompt: parsedAgent.prompt ?? "",
          resumeFileName: parsedAgent.resumeFileName ?? "",
          jobsApplied: parsedAgent.jobsApplied ?? 0,
          createdAt: parsedAgent.createdAt ?? new Date().toISOString(),
        });
      } catch {
        window.localStorage.removeItem(AGENT_STORAGE_KEY);
      }
    }
    setIsHydrated(true);
  }, []);

  const handleDeployAgent = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    const trimmedName = formData.name.trim();
    const trimmedRoleTarget = formData.roleTarget.trim();
    const trimmedLocationPreference = formData.locationPreference.trim();
    const trimmedPrompt = formData.prompt.trim();

    if (
      !trimmedName ||
      !trimmedRoleTarget ||
      !trimmedLocationPreference ||
      !trimmedPrompt
    ) {
      setError("Please complete all agent fields before deploying.");
      return;
    }

    if (!resumeFile) {
      setError("Please upload a resume PDF before deploying.");
      return;
    }

    const isPdfFile =
      resumeFile.type === "application/pdf" ||
      resumeFile.name.toLowerCase().endsWith(".pdf");

    if (!isPdfFile) {
      setError("Resume must be a PDF file.");
      return;
    }

    const deployedAgent: JobAgent = {
      id: `agent-${Date.now()}`,
      name: trimmedName,
      roleTarget: trimmedRoleTarget,
      locationPreference: trimmedLocationPreference,
      prompt: trimmedPrompt,
      resumeFileName: resumeFile.name,
      jobsApplied: 0,
      createdAt: new Date().toISOString(),
    };

    window.localStorage.setItem(AGENT_STORAGE_KEY, JSON.stringify(deployedAgent));
    setAgent(deployedAgent);
    setActiveTab("overview");
    setFormData(emptyFormState);
    setResumeFile(null);
    setSuccessMessage(`"${trimmedName}" deployed and now ready to apply.`);
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {!agent ? (
          <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
            <h1 className="text-3xl font-semibold text-gray-900">
              Deploy your AI agent
            </h1>
            <p className="mt-2 text-gray-600">
              You can deploy one active agent for now. Complete the form below
              to launch your agent.
            </p>

            <form onSubmit={handleDeployAgent} className="mt-6 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">
                    Agent name
                  </span>
                  <input
                    value={formData.name}
                    onChange={(event) =>
                      setFormData((previousFormData) => ({
                        ...previousFormData,
                        name: event.target.value,
                      }))
                    }
                    type="text"
                    placeholder="e.g. Remote Frontend Agent"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-gray-500 focus:outline-none"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-gray-700">
                    Target role
                  </span>
                  <input
                    value={formData.roleTarget}
                    onChange={(event) =>
                      setFormData((previousFormData) => ({
                        ...previousFormData,
                        roleTarget: event.target.value,
                      }))
                    }
                    type="text"
                    placeholder="e.g. Product Designer"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-gray-500 focus:outline-none"
                  />
                </label>
              </div>

              <label className="space-y-2">
                <span className="text-sm font-medium text-gray-700">
                  Location preference
                </span>
                <input
                  value={formData.locationPreference}
                  onChange={(event) =>
                    setFormData((previousFormData) => ({
                      ...previousFormData,
                      locationPreference: event.target.value,
                    }))
                  }
                  type="text"
                  placeholder="e.g. Remote, Hybrid - Berlin, Onsite - London"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-gray-500 focus:outline-none"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-gray-700">
                  Agent instruction prompt
                </span>
                <textarea
                  value={formData.prompt}
                  onChange={(event) =>
                    setFormData((previousFormData) => ({
                      ...previousFormData,
                      prompt: event.target.value,
                    }))
                  }
                  rows={5}
                  placeholder="Describe how the agent should apply, what to emphasize, and what jobs to skip."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 focus:border-gray-500 focus:outline-none"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-gray-700">
                  Resume PDF
                </span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={(event) => {
                    const selectedFile = event.target.files?.[0] ?? null;
                    setResumeFile(selectedFile);
                  }}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 file:mr-3 file:rounded-md file:border-0 file:bg-gray-900 file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-gray-800"
                />
                <p className="text-xs text-gray-500">
                  Upload your latest resume in PDF format only.
                </p>
              </label>

              {error ? (
                <p className="text-sm font-medium text-red-600">{error}</p>
              ) : null}
              {successMessage ? (
                <p className="text-sm font-medium text-green-600">
                  {successMessage}
                </p>
              ) : null}

              <button
                type="submit"
                className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
              >
                Deploy agent
              </button>
            </form>
          </section>
        ) : (
          <section className="rounded-2xl bg-white p-6 shadow-sm">
            <h1 className="text-3xl font-semibold text-gray-900">Dashboard</h1>
            <p className="mt-2 text-gray-600">
              Your agent is active and applying based on your instructions.
            </p>

            <div className="mt-6 flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-gray-50 p-2">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === "overview"
                    ? "bg-gray-900 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("thoughts")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === "thoughts"
                    ? "bg-gray-900 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                Agent Thoughts
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("applications")}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === "applications"
                    ? "bg-gray-900 text-white"
                    : "bg-white text-gray-700 hover:bg-gray-100"
                }`}
              >
                Job Applications So Far
              </button>
            </div>

            {activeTab === "overview" ? (
              <>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm text-gray-600">Active agent</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900">
                      {agent.name}
                    </p>
                  </div>
                  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                    <p className="text-sm text-gray-600">Jobs applied</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900">
                      {agent.jobsApplied}
                    </p>
                  </div>
                </div>

                <article className="mt-6 rounded-xl border border-gray-200 p-5">
                  <h2 className="text-lg font-semibold text-gray-900">
                    {agent.name}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600">
                    Target: {agent.roleTarget} | Location:{" "}
                    {agent.locationPreference}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Resume: {agent.resumeFileName || "Not provided"}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Deployed{" "}
                    {new Date(agent.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                  <p className="mt-4 text-sm text-gray-700">{agent.prompt}</p>
                </article>
              </>
            ) : null}

            {activeTab === "thoughts" ? (
              <section className="mt-6 rounded-xl border border-gray-200 p-5">
                <h2 className="text-lg font-semibold text-gray-900">
                  Agent thoughts
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  Live reasoning trace for this active agent.
                </p>
                <div className="mt-4 space-y-3">
                  <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                    Analyzing best-fit opportunities for{" "}
                    <span className="font-medium">{agent.roleTarget}</span> in{" "}
                    <span className="font-medium">
                      {agent.locationPreference}
                    </span>
                    .
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                    Prioritizing listings that align with uploaded resume:{" "}
                    <span className="font-medium">
                      {agent.resumeFileName || "resume not found"}
                    </span>
                    .
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                    Following user prompt instructions to tailor tone and
                    relevance before each submission.
                  </div>
                </div>
              </section>
            ) : null}

            {activeTab === "applications" ? (
              <section className="mt-6 rounded-xl border border-gray-200 p-5">
                <h2 className="text-lg font-semibold text-gray-900">
                  Job applications so far
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  Tracking submitted applications for the active agent.
                </p>
                {agent.jobsApplied === 0 ? (
                  <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-600">
                    No applications submitted yet. The agent is preparing
                    matches based on your prompt and role target.
                  </div>
                ) : (
                  <ul className="mt-4 space-y-3">
                    {Array.from({ length: agent.jobsApplied }).map((_, index) => (
                      <li
                        key={`application-${index + 1}`}
                        className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700"
                      >
                        Application #{index + 1} submitted for{" "}
                        <span className="font-medium">{agent.roleTarget}</span>.
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ) : null}
          </section>
        )}
      </main>
    </div>
  );
}
