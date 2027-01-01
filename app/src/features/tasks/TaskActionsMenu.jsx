import { useRef } from "react";

import {
	CalendarBlankIcon,
	CalendarPlusIcon,
	DotsThreeIcon,
	PencilSimpleIcon,
	TrashIcon,
} from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { cn } from "@/lib/utils";

// Display reusable task management actions.
export default function TaskActionsMenu({
	taskTitle,
	isPending = false,
	enableRescheduling = false,
	canMoveToToday = false,
	canMoveToTomorrow = false,
	onEdit,
	onReschedule,
	onDelete,
}) {
	// Preserve the menu trigger for focus restoration.
	const actionsRef = useRef(null);

	// Store the selected action until the menu closes.
	const pendingAction = useRef(null);

	// Determine whether any rescheduling actions are available.
	const showRescheduling =
		enableRescheduling && (canMoveToToday || canMoveToTomorrow);

	// Queue an action before closing the dropdown.
	function queueAction(action) {
		pendingAction.current = () => action(actionsRef.current);
	}

	// Execute the selected action after the menu closes.
	function handleCloseAutoFocus(event) {
		const action = pendingAction.current;

		pendingAction.current = null;

		// Preserve normal focus restoration when dismissing the menu.
		if (!action) {
			return;
		}

		// Transfer focus to the selected action.
		event.preventDefault();

		action();
	}

	return (
		<DropdownMenu modal={false}>
			{/* Display the task action menu trigger. */}
			<DropdownMenuTrigger asChild>
				<Button
					ref={actionsRef}
					type="button"
					variant="ghost"
					size="icon"
					className="size-11 shrink-0 rounded-md shadow-none"
					disabled={isPending}
					aria-busy={isPending}
					aria-label={`Actions for ${taskTitle}`}>
					<DotsThreeIcon
						weight="bold"
						aria-hidden="true"
					/>
				</Button>
			</DropdownMenuTrigger>

			{/* Display available task actions. */}
			<DropdownMenuContent
				align="end"
				collisionPadding={12}
				className={cn(
					enableRescheduling
						? "w-48 max-w-[calc(100vw-1.5rem)] rounded-lg bg-popover"
						: "w-40",
				)}
				onCloseAutoFocus={handleCloseAutoFocus}>
				{/* Open the existing task edit dialog. */}
				<DropdownMenuItem
					className={cn(enableRescheduling && "min-h-9")}
					onSelect={() => queueAction(onEdit)}>
					<PencilSimpleIcon aria-hidden="true" />
					Edit task
				</DropdownMenuItem>

				{/* Display the available quick rescheduling actions. */}
				{showRescheduling && (
					<>
						<DropdownMenuSeparator />

						<DropdownMenuLabel>Reschedule</DropdownMenuLabel>

						{/* Move an overdue task to today. */}
						{canMoveToToday && (
							<DropdownMenuItem
								className="min-h-9"
								onSelect={() =>
									queueAction((opener) =>
										onReschedule(0, opener),
									)
								}>
								<CalendarBlankIcon aria-hidden="true" />
								Move to today
							</DropdownMenuItem>
						)}

						{/* Postpone an incomplete task until tomorrow. */}
						{canMoveToTomorrow && (
							<DropdownMenuItem
								className="min-h-9"
								onSelect={() =>
									queueAction((opener) =>
										onReschedule(1, opener),
									)
								}>
								<CalendarPlusIcon aria-hidden="true" />
								Move to tomorrow
							</DropdownMenuItem>
						)}
					</>
				)}

				<DropdownMenuSeparator />

				{/* Open the existing delete confirmation dialog. */}
				<DropdownMenuItem
					variant="destructive"
					className={cn(enableRescheduling && "min-h-9")}
					onSelect={() => queueAction(onDelete)}>
					<TrashIcon aria-hidden="true" />
					Delete task
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
