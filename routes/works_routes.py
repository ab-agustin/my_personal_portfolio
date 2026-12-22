from unittest import result

from flask import render_template, request, session

from projects.stacks import Stack
from projects.infix_postfix import infix_to_postfix
from projects.linked_list import LinkedList
from projects.queue import Queue
from projects.dequeue import DeQueue
from projects.binary_tree import BinaryTree, Node
from projects.searching import linear_search, binary_search, ternary_search, exponential_search, interpolation_search, jump_search


# =====================================================
# LINKED LIST INSTANCE
# =====================================================

linked_list = LinkedList()


# =====================================================
# BINARY TREE HELPER FUNCTIONS
# =====================================================

def tree_to_dict(node):
    """Convert a binary tree into a dictionary for session storage."""

    if node is None:
        return None

    return {
        "value": node.value,
        "left": tree_to_dict(node.left),
        "right": tree_to_dict(node.right)
    }


def dict_to_tree(data):
    """Convert saved dictionary data back into a binary tree."""

    if data is None:
        return None

    node = Node(data["value"])
    node.left = dict_to_tree(data.get("left"))
    node.right = dict_to_tree(data.get("right"))

    return node


# =====================================================
# REGISTER WORKS ROUTES
# =====================================================

def register_works_routes(app):

    # =================================================
    # CONVERT STRING TO UPPERCASE
    # =================================================

    @app.route("/works/uppercase", methods=["GET", "POST"])
    def uppercase():

        result = None

        if request.method == "POST":
            input_string = request.form.get("inputString", "")
            result = input_string.upper()

        return render_template(
            "touppercase.html",
            result=result
        )


    # =================================================
    # CALCULATE THE AREA OF A CIRCLE
    # =================================================

    @app.route("/works/area/circle", methods=["GET", "POST"])
    def acircle():

        result = None

        if request.method == "POST":
            radius = request.form.get("radius", "")

            try:
                radius = float(radius)

                if radius < 0:
                    result = "Radius cannot be negative."
                else:
                    result = 3.14 * radius * radius

            except ValueError:
                result = "Please enter a valid radius."

        return render_template(
            "circle.html",
            result=result
        )


    # =================================================
    # CALCULATE THE AREA OF A TRIANGLE
    # =================================================

    @app.route("/works/area/triangle", methods=["GET", "POST"])
    def atriangle():

        result = None

        if request.method == "POST":
            base = request.form.get("base", "")
            height = request.form.get("height", "")

            try:
                base = float(base)
                height = float(height)

                if base < 0 or height < 0:
                    result = "Base and height cannot be negative."
                else:
                    result = 0.5 * base * height

            except ValueError:
                result = "Please enter a valid base and height."

        return render_template(
            "triangle.html",
            result=result
        )


    # =================================================
    # STACK OPERATIONS USING A LINKED LIST
    # =================================================

    @app.route("/works/stacks", methods=["GET", "POST"])
    def stacks():

        stack = Stack()

        for value in reversed(session.get("stack_elements", [])):
            stack.push(value)

        message = None

        if request.method == "POST":

            action = request.form.get("action")

            if action == "push":

                value = request.form.get("value", "").strip()

                if value:
                    stack.push(value)
                    message = f"Pushed {value} onto the stack."
                else:
                    message = "Please enter a value."

            elif action == "pop":

                value = stack.pop()

                if value is not None:
                    message = f"Popped: {value}"
                else:
                    message = "Stack is empty."

            elif action == "peek":

                value = stack.peek()

                if value is not None:
                    message = f"Top element: {value}"
                else:
                    message = "Stack is empty."

        session["stack_elements"] = stack.get_elements()

        return render_template(
            "stacks.html",
            elements=stack.get_elements(),
            message=message
        )


    # =================================================
    # INFIX TO POSTFIX
    # =================================================

    @app.route("/works/infix-postfix", methods=["GET", "POST"])
    def infix_postfix():

        result = None
        error = None

        if request.method == "POST":

            expression = request.form.get(
                "expression",
                ""
            ).strip()

            if expression:
                try:
                    result = infix_to_postfix(expression)
                except ValueError as e:
                    error = str(e)
            else:
                error = "Please enter an expression."

        return render_template(
            "infix_postfix.html",
            result=result,
            error=error
        )


    # =================================================
    # LINKED LIST ACTIVITY
    # =================================================

    @app.route("/works/linked-list", methods=["GET", "POST"])
    def linked_list_page():

        message = None

        if request.method == "POST":

            action = request.form.get("action")
            value = request.form.get("value", "").strip()

            if action in ("add", "add_beginning", "delete", "search"):

                if not value:
                    message = "Please enter a value."

                else:

                    if action in ("add", "add_beginning"):

                        if action == "add_beginning":
                            linked_list.add_at_beginning(value)
                        else:
                            linked_list.add(value)

                        message = f"Added {value} successfully."

                    elif action == "delete":

                        if linked_list.delete(value):
                            message = f"Deleted {value} successfully."
                        else:
                            message = f"{value} was not found."

                    elif action == "search":

                        position = linked_list.search(value)

                        if position is not None:
                            message = f"{value} found at position {position}."
                        else:
                            message = f"{value} was not found."

            elif action == "delete_beginning":

                deleted = linked_list.delete_at_beginning()

                if deleted is not None:
                    message = f"Deleted {deleted} from the beginning."
                else:
                    message = "The linked list is empty."

        return render_template(
            "linked_list.html",
            nodes=linked_list.get_elements(),
            message=message
        )


    # =================================================
    # QUEUE
    # =================================================

    @app.route("/works/queue", methods=["GET", "POST"])
    def queue_page():

        queue = Queue()
        elements = session.get("queue_elements", [])

        for item in elements:
            queue.enqueue(item)

        message = ""

        if request.method == "POST":

            action = request.form.get("action")

            if action == "enqueue":

                value = request.form.get("value", "").strip()

                if value:
                    queue.enqueue(value)
                    message = f"{value} added to the queue."
                else:
                    message = "Please enter a value."

            elif action == "dequeue":

                removed = queue.dequeue()

                if removed is None:
                    message = "The queue is empty."
                else:
                    message = f"{removed} removed from the queue."

            elif action == "peek":

                front_item = queue.peek()

                if front_item is None:
                    message = "The queue is empty."
                else:
                    message = f"Front item: {front_item}"

            elements = queue.display()
            session["queue_elements"] = elements

        return render_template(
            "queue.html",
            elements=queue.display(),
            message=message
        )


    # =================================================
    # DEQUEUE
    # =================================================

    @app.route("/works/dequeue", methods=["GET", "POST"])
    def dequeue_page():

        queue = DeQueue()
        elements = session.get("dequeue_elements", [])

        for item in elements:
            queue.enqueue(item)

        message = ""

        if request.method == "POST":

            action = request.form.get("action")

            if action == "enqueue":

                value = request.form.get("value", "").strip()

                if value:
                    queue.enqueue(value)
                    message = f"{value} added."
                else:
                    message = "Please enter a value."

            elif action == "dequeue":

                removed = queue.dequeue()

                if removed is None:
                    message = "The queue is empty."
                else:
                    message = f"{removed} removed from the front."

            elements = queue.display()
            session["dequeue_elements"] = elements

        return render_template(
            "dequeue.html",
            elements=queue.display(),
            message=message
        )


    # =================================================
    # SORTING ACTIVITIES
    # =================================================

    @app.route("/works/sorting")
    def sorting_menu():
        return render_template("sorting_menu.html")


    @app.route("/works/sorting/bubble")
    def bubble_sort():
        return render_template("bubble_sort.html")


    @app.route("/works/sorting/selection")
    def selection_sort():
        return render_template("selection_sort.html")


    @app.route("/works/sorting/insertion")
    def insertion_sort():
        return render_template("insertion_sort.html")


    @app.route("/works/sorting/quick")
    def quick_sort():
        return render_template("quick_sort.html")


    @app.route("/works/sorting/merge")
    def merge_sort():
        return render_template("merge_sort.html")


    # =================================================
    # BINARY TREE
    # =================================================

    @app.route("/works/binary-tree", methods=["GET", "POST"])
    def binary_tree():

        tree = BinaryTree()

        # Restore the saved tree from the session
        saved_tree = session.get("binary_tree_data")
        tree.root = dict_to_tree(saved_tree)

        message = None
        search_result = None
        traversal_result = None

        if request.method == "POST":

            action = request.form.get("action")
            value = request.form.get("value", "").strip()
            parent_value = request.form.get(
                "parent_value",
                ""
            ).strip()

            # -----------------------------------------
            # SET ROOT NODE
            # -----------------------------------------

            if action == "set_root":

                if not value:
                    message = "Please enter a value for the root."

                elif tree.root is not None:
                    message = "The root node already exists."

                else:
                    tree.root = Node(value)
                    message = f"{value} was added as the root node."


            # -----------------------------------------
            # INSERT LEFT CHILD
            # -----------------------------------------

            elif action == "insert_left":

                if not value or not parent_value:
                    message = "Please enter both the node and parent values."

                elif tree.root is None:
                    message = "Please create a root node first."

                else:

                    parent = tree.search(
                        tree.root,
                        parent_value
                    )

                    if parent is not None:
                        tree.insert_left(parent, value)
                        message = f"{value} was inserted to the left of {parent_value}."
                    else:
                        message = f"Parent node {parent_value} was not found."


            # -----------------------------------------
            # INSERT RIGHT CHILD
            # -----------------------------------------

            elif action == "insert_right":

                if not value or not parent_value:
                    message = "Please enter both the node and parent values."

                elif tree.root is None:
                    message = "Please create a root node first."

                else:

                    parent = tree.search(
                        tree.root,
                        parent_value
                    )

                    if parent is not None:
                        tree.insert_right(parent, value)
                        message = f"{value} was inserted to the right of {parent_value}."
                    else:
                        message = f"Parent node {parent_value} was not found."


            # -----------------------------------------
            # SEARCH NODE
            # -----------------------------------------

            elif action == "search":

                if not value:
                    message = "Please enter a value to search."

                else:

                    found = tree.search(
                        tree.root,
                        value
                    )

                    if found is not None:
                        search_result = f"{value} was found in the binary tree."
                    else:
                        search_result = f"{value} was not found in the binary tree."


            # -----------------------------------------
            # DELETE NODE
            # -----------------------------------------

            elif action == "delete":

                if not value:
                    message = "Please enter a value to delete."

                else:

                    found = tree.search(
                        tree.root,
                        value
                    )

                    if found is not None:
                        tree.root = tree.delete_node(
                            tree.root,
                            value
                        )
                        message = f"{value} was deleted from the binary tree."
                    else:
                        message = f"{value} was not found in the binary tree."


            # -----------------------------------------
            # PREORDER TRAVERSAL
            # -----------------------------------------

            elif action == "preorder":

                traversal_result = tree.preorder_traversal(
                    tree.root,
                    ""
                ).strip()

                if not traversal_result:
                    traversal_result = "The binary tree is empty."


            # -----------------------------------------
            # INORDER TRAVERSAL
            # -----------------------------------------

            elif action == "inorder":

                traversal_result = tree.inorder_traversal(
                    tree.root,
                    ""
                ).strip()

                if not traversal_result:
                    traversal_result = "The binary tree is empty."


            # -----------------------------------------
            # POSTORDER TRAVERSAL
            # -----------------------------------------

            elif action == "postorder":

                traversal_result = tree.post_traversal(
                    tree.root,
                    ""
                ).strip()

                if not traversal_result:
                    traversal_result = "The binary tree is empty."


        # Save the updated tree in the session
        session["binary_tree_data"] = tree_to_dict(tree.root)

        return render_template(
            "binary_tree.html",
            root=tree_to_dict(tree.root),
            message=message,
            search_result=search_result,
            traversal_result=traversal_result
        )


    # =================================================
    # SEARCHING PAGE
    # =================================================

    @app.route("/works/searching")
    def searching():
        return render_template("searching.html")

    # =================================================
    # INDIVIDUAL SEARCHING ALGORITHMS
    # =================================================

    @app.route("/works/searching/linear", methods=["GET", "POST"])
    def linear_search_page():
        result = None
        error = None
        array = []
        target = None

        if request.method == "POST":
            try:
                raw_array = request.form.get("array", "").strip()
                raw_target = request.form.get("target", "").strip()

                if not raw_array or not raw_target:
                    raise ValueError("Please enter both the array and target.")

                array = [int(x.strip()) for x in raw_array.split(",")]
                target = int(raw_target)

                result = linear_search(array, target)

            except ValueError as e:
                error = str(e)

        return render_template(
            "linear_search.html",
            result=result,
            error=error,
            array=array,
            target=target
        )

    @app.route("/works/searching/binary")
    def binary_search_page():
        return render_template("binary_search.html")

    @app.route("/works/searching/ternary")
    def ternary_search_page():
        return render_template("ternary_search.html")

    @app.route("/works/searching/exponential")
    def exponential_search_page():
        return render_template("exponential_search.html")

    @app.route("/works/searching/interpolation")
    def interpolation_search_page():
        return render_template("interpolation_search.html")

    @app.route("/works/searching/jump")
    def jump_search_page():
        return render_template("jump_search.html")