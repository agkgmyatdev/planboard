import { useRef } from "react";

import {
	FolderSimpleIcon,
	CaretDownIcon,
	DotsThreeIcon,
	PencilSimpleIcon,
	TrashIcon,
} from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
	DropdownMenu,
	DropdownMenuTrigger,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

// Display an expandable project card
export default function ProjectCard({ project, onEdit, onDelete }) {
	// Store the action until the dropdown has closed
	const pendingAction = useRef(null);

	// Format the project creation date
	const createdOn = new Date(project.createdAt).toLocaleDateString();

	// Use a valid project color or fall back to the default color
	const projectColor = /^#[0-9a-fA-F]{6}$/.test(project.color ?? "")
		? project.color
		: "#6366f1";

	return (
		<Card className="min-w-0 gap-0 border py-0 shadow-none ring-0">
			{/* Keep project details collapsed initially */}
			<Collapsible>
				{/* Project heading and actions */}
				<div className="flex min-w-0 items-center">
					<h2 className="min-w-0 flex-1">
						<CollapsibleTrigger asChild>
							<button
								type="button"
								className="group flex w-full min-w-0 items-center gap-3 p-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
								{/* Display the configured project color */}
								<span
									className="flex size-11 shrink-0 items-center justify-center rounded-lg"
									style={{
										backgroundColor: `${projectColor}20`,
									}}>
									<FolderSimpleIcon
										weight="duotone"
										color={projectColor}
										className="size-6"
										aria-hidden="true"
									/>
								</span>

								{/* Project name and creation date */}
								<span className="min-w-0 flex-1 space-y-1">
									<span className="block wrap-break-word text-base font-semibold tracking-tight">
										{project.name}
									</span>

									<span className="block text-xs text-muted-foreground">
										Created {createdOn}
									</span>
								</span>

								{/* Rotate the indicator when expanded */}
								<CaretDownIcon
									className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
									aria-hidden="true"
								/>
							</button>
						</CollapsibleTrigger>
					</h2>

					{/* Project actions dropdown */}
					<div className="shrink-0 pr-3">
						<DropdownMenu modal={false}>
							<DropdownMenuTrigger asChild>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									className="size-11"
									aria-label={`Actions for ${project.name}`}>
									<DotsThreeIcon
										weight="bold"
										aria-hidden="true"
									/>
								</Button>
							</DropdownMenuTrigger>

							<DropdownMenuContent
								align="end"
								className="w-40"
								onCloseAutoFocus={(event) => {
									const action = pendingAction.current;

									pendingAction.current = null;

									if (action) {
										event.preventDefault();
										action();
									}
								}}>
								{/* Open the project edit dialog */}
								<DropdownMenuItem
									onSelect={() => {
										pendingAction.current = () =>
											onEdit(project);
									}}>
									<PencilSimpleIcon aria-hidden="true" />
									Edit project
								</DropdownMenuItem>

								<DropdownMenuSeparator />

								{/* Open the delete confirmation dialog */}
								<DropdownMenuItem
									variant="destructive"
									onSelect={() => {
										pendingAction.current = () =>
											onDelete(project);
									}}>
									<TrashIcon aria-hidden="true" />
									Delete project
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				</div>

				{/* Display additional project details when expanded */}
				<CollapsibleContent className="border-t">
					<div className="space-y-2 p-4">
						<h3 className="text-sm font-medium">Description</h3>

						<p className="wrap-break-word whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
							{project.description || "No description provided."}
						</p>
					</div>
				</CollapsibleContent>
			</Collapsible>
		</Card>
	);
}
