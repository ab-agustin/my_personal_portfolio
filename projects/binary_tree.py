
from collections import deque


class Node:
    """A node in a binary tree."""

    def __init__(self, value, left=None, right=None):
        self.value = value
        self.left = left
        self.right = right


class BinaryTree:
    """A binary tree data structure."""

    def __init__(self, root_value=None):
        self.root = Node(root_value) if root_value is not None else None

    # INSERT LEFT
    def insert_left(self, current_node, value):
        """Insert a node as the left child of the current node."""

        if current_node.left is None:
            current_node.left = Node(value)
        else:
            new_node = Node(value)
            new_node.left = current_node.left
            current_node.left = new_node

    # INSERT RIGHT
    def insert_right(self, current_node, value):
        """Insert a node as the right child of the current node."""

        if current_node.right is None:
            current_node.right = Node(value)
        else:
            new_node = Node(value)
            new_node.right = current_node.right
            current_node.right = new_node

    # PREORDER TRAVERSAL
    def preorder_traversal(self, start, traversal):
        """Traverse the tree: Root, Left, Right."""

        if start:
            traversal += str(start.value) + " "
            traversal = self.preorder_traversal(start.left, traversal)
            traversal = self.preorder_traversal(start.right, traversal)

        return traversal

    # INORDER TRAVERSAL
    def inorder_traversal(self, start, traversal):
        """Traverse the tree: Left, Root, Right."""

        if start:
            traversal = self.inorder_traversal(start.left, traversal)
            traversal += str(start.value) + " "
            traversal = self.inorder_traversal(start.right, traversal)

        return traversal

    # POSTORDER TRAVERSAL
    def post_traversal(self, start, traversal):
        """Traverse the tree: Left, Right, Root."""

        if start:
            traversal = self.post_traversal(start.left, traversal)
            traversal = self.post_traversal(start.right, traversal)
            traversal += str(start.value) + " "

        return traversal

    # SEARCH
    def search(self, root, key):
        """Search for a value in the binary tree."""

        if root is None:
            return None

        if root.value == key:
            return root

        # Search the left subtree
        found = self.search(root.left, key)

        if found is not None:
            return found

        # Search the right subtree
        return self.search(root.right, key)

    # DELETE NODE
    def delete_node(self, root, key):
        """Delete a node while maintaining the binary tree structure."""

        if root is None:
            return None

        # Find the node to delete and the deepest node
        queue = deque([(root, None)])

        target = None
        deepest = None
        deepest_parent = None

        while queue:
            current, parent = queue.popleft()

            if current.value == key and target is None:
                target = current

            deepest = current
            deepest_parent = parent

            if current.left:
                queue.append((current.left, current))

            if current.right:
                queue.append((current.right, current))

        # Key was not found
        if target is None:
            return root

        # Replace the target value with the deepest node's value
        if target is not deepest:
            target.value = deepest.value

        # Remove the deepest node
        if deepest_parent is None:
            return None

        if deepest_parent.left is deepest:
            deepest_parent.left = None
        else:
            deepest_parent.right = None

        return root


# EXAMPLE USAGE
if __name__ == "__main__":

    tree = BinaryTree("R")

    # Insert nodes
    tree.insert_left(tree.root, "A")
    tree.insert_right(tree.root, "B")

    tree.insert_left(tree.root.left, "C")
    tree.insert_right(tree.root.left, "D")

    tree.insert_left(tree.root.right, "E")
    tree.insert_right(tree.root.right, "F")

    tree.insert_left(tree.root.right.right, "G")

    # Display traversals
    print("Preorder traversal:",
          tree.preorder_traversal(tree.root, ""))

    print("Inorder traversal:",
          tree.inorder_traversal(tree.root, ""))

    print("Postorder traversal:",
          tree.post_traversal(tree.root, ""))

    # Search
    result = tree.search(tree.root, "F")

    if result:
        print("F was found in the binary tree.")
    else:
        print("F was not found in the binary tree.")

    # Delete
    tree.root = tree.delete_node(tree.root, "F")

    print("Postorder after deletion:",
          tree.post_traversal(tree.root, ""))
