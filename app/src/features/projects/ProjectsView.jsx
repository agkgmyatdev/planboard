import { useState } from "react";
import { useProjects } from "./projects-queries";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { FolderSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import ProjectCard from "./ProjectCard";
import ProjectFormDialog from "./ProjectFormDialog";
import DeleteProjectDialog from "./DeleteProjectDialog";

export default function ProjectsView() {
	const { data: projects, isPending, isError, refetch } = useProjects();

	const [formOpen, setFormOpen] = useState(false);
	// The project being edited; null means "creating a new one"
	const [editing, setEditing] = useState(null);
	const [deleting, setDeleting] = useState(null);

	function openCreate() {
		setEditing(null);
		setFormOpen(true);
	}

	function openEdit(project) {
		setEditing(project);
		setFormOpen(true);
	}

	function renderContent() {
		if (isPending) {
			return (
				<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
					{[1, 2, 3].map((n) => (
						<Skeleton
							key={n}
							className="h-36 w-full"
						/>
					))}
				</div>
			);
		}

		if (isError) {
			return (
				<div className="flex flex-col items-start gap-3 rounded-lg border p-6">
					<p className="text-sm text-foreground">
						Could not load your projects.
					</p>
					<Button
						variant="outline"
						onClick={() => refetch()}>
						Try again
					</Button>
				</div>
			);
		}

		if (projects.length === 0) {
			return (
				<div className="flex flex-col items-center gap-3 rounded-lg  border border-dash p-10 text-center">
					<FolderSimpleIcon
						className="size-10 text-muted-foreground"
						aria-hidden="true"
					/>
					<p className="font-medium">No projects yet</p>
					<p className="max-w-xs text-sm text-muted-foreground">
						Create a project to group related tasks together.
					</p>
					<Button onClick={openCreate}>
						<PlusIcon aria-hidden="true" />
						New project
					</Button>
				</div>
			);
		}

		return (
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{projects.map((project) => (
					<ProjectCard
						key={project.id}
						project={project}
						onEdit={openEdit}
						onDelete={setDeleting}
					/>
				))}
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-col gap-1">
					<h1 className="text-2xl font-semibold">Projects</h1>
					<p className="text-sm text-muted-foreground">
						{projects
							? `${projects.length} in total`
							: "Groups your tasks by project"}
					</p>
				</div>

				<Button
					onClick={openCreate}
					className="w-full sm:w-auto">
					<PlusIcon aria-hidden="true" />
					New project
				</Button>
			</div>

			{renderContent()}

			<ProjectFormDialog
				open={formOpen}
				onOpenChange={setFormOpen}
				project={editing}
			/>
			<DeleteProjectDialog
				project={deleting}
				onClose={() => setDeleting(null)}
			/>
		</div>
	);
}
