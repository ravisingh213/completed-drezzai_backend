const FolderAndFile = require("../models/uploadModal");
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

// Create folder

const createFolder = async (req, res) => {
  try {
    const { name, parent } = req.body;

    if (parent) {
      const parentFolder = await FolderAndFile.findById(parent);
      if (!parentFolder) {
        return res.status(404).json({
          success: false,
          message: "Parent folder not found",
        });
      } else if (parentFolder.type !== "folder") {
        return res.status(400).json({
          success: false,
          message: "Parent folder is not a folder",
        });
      }
    }
    const folder = new FolderAndFile({
      name,
      userId: req.user._id,
      type: "folder",
      parent: parent || null,
    });
    await folder.save();
    res.status(200).json({
      success: true,
      message: "Folder created successfully",
      data: folder,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const createFile = async (req, res) => {
  try {
    const { name, parent, content } = req.body;

    if (parent) {
      const parentFolder = await FolderAndFile.findById(parent);
      if (!parentFolder) {
        return res.status(404).json({
          success: false,
          message: "Parent folder not found",
        });
      } else if (parentFolder.type !== "folder") {
        return res.status(400).json({
          success: false,
          message: "Parent folder is not a folder",
        });
      }
    }

    const file = new FolderAndFile({
      name,
      userId: req.user._id,
      type: "file",
      parent,
      content,
    });
    await file.save();
    res.status(200).json({
      success: true,
      message: "File created successfully",
      data: file,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get folder contents
// GET /folder/:id/contents

// const getFolderById = async (req, res) => {
//   try {
//     const folderId = req.params.id;
//     const folder = await FolderAndFile.find({folderId});

//     if (!folder || folder.type !== "folder") {
//       return res.status(404).json({
//         status: false,
//         message: "Folder not found"
//        });
//     }
//     const children = await FolderAndFile.find({ parent: folderId, userId:req.user._id }).lean();

//     res.status(200).json({
//       success: true,
//       message: "Folder contents retrieved successfully",
//       data: children,
//     });
// }catch (error) {
//     res.status(400).json({
//       success: false,
//       message: err.message,
//     });
// }
// }

const getFoldersAndFiles = async (req, res) => {
  try {
    const items = await FolderAndFile.find({
      userId: req.user._id,
      isDeleted: false,
    }).lean(); // get all folders/files

    const itemMap = {};
    const tree = [];

    // Init all items with children = []
    items.forEach((item) => {
      item.children = [];
      itemMap[item._id] = item;
    });

    // Nest children into their parents
    items.forEach((item) => {
      if (item.parent) {
        itemMap[item.parent]?.children.push(item);
      } else {
        tree.push(item); // root folders/files
      }
    });

    res.status(200).json({
      success: true,
      message: "Folders and files retrieved successfully",
      data: tree,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getFolder = async (req, res) => {
  try {
    const folders = await FolderAndFile.find({
      type: "folder",
      userId: req.user._id,
      isDeleted: false,
    }).lean();

    const folderMap = {};
    const tree = [];

    // Initialize all folders with children
    folders.forEach((folder) => {
      folder.children = [];
      folderMap[folder._id.toString()] = folder;
    });

    // Build tree structure
    folders.forEach((folder) => {
      if (folder.parent) {
        const parent = folderMap[folder.parent.toString()];
        if (parent) {
          parent.children.push(folder);
        }
      } else {
        tree.push(folder); // Root folder
      }
    });

    res.status(200).json({
      success: true,
      message: "Folders retrieved successfully",
      data: tree,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// const deleteFolderAndFile = async (req, res) => {
//   try {
//       const itemId = req.params.id;
//       const userId = req.user._id;

//       // Step 1: Find the item and verify it belongs to the current user
//       const item = await FolderAndFile.findOne({ _id: itemId, userId });
//       if (!item) {
//         return res.status(404).json({status: false, message: "Item not found or you don't have permission" });
//       }

//       if (item.type === "file") {
//         // Just delete the file
//         const deletedFile = await FolderAndFile.findOneAndDelete({ _id: itemId, userId });
//         return res.status(200).json({
//           status: true,
//           message: "File deleted successfully",
//           data: [deletedFile]
//         });
//       }

//       // If it's a folder, recursively find and delete all its descendants
//       const getAllDescendantIds = async (parentId) => {
//         const children = await FolderAndFile.find({ parent: parentId, userId }).lean();
//         let ids = children.map((child) => child._id);

//         for (const child of children) {
//           const nestedIds = await getAllDescendantIds(child._id);
//           ids = ids.concat(nestedIds);
//         }

//         return ids;
//       };

//       const descendantIds = await getAllDescendantIds(itemId);

//       // Get all items before deletion to return them
//       const allItemsToDelete = await FolderAndFile.find({
//         _id: { $in: [...descendantIds, itemId] },
//         userId
//       });

//       // Delete the items, ensuring they belong to the current user
//       await FolderAndFile.deleteMany({
//         _id: { $in: [...descendantIds, itemId] },
//         userId
//       });

//       res.status(200).json({
//         status: true,
//         message: "Folder and all its contents deleted successfully",
//         data: allItemsToDelete
//       });
//   } catch (error) {
//       res.status(400).json({
//         success: false,
//         message: error.message,
//       });
//   }
// }

const deleteFolderAndFile = async (req, res) => {
  try {
    const itemId = req.params.id;
    const userId = req.user._id;

    // Step 1: Find the item and verify it belongs to the current user
    const item = await FolderAndFile.findOne({
      _id: itemId,
      userId,
      isDeleted: false,
    });
    if (!item) {
      return res.status(404).json({
        status: false,
        message: "Item not found or you don't have permission",
      });
    }

    if (item.type === "file") {
      // Delete the file from filesystem if it has a content path
      // if (item.content && item.content.startsWith("/uploads/")) {
      //   const filePath = path.join(__dirname, "..", item.content);
      //   if (fs.existsSync(filePath)) {
      //     fs.unlinkSync(filePath);
      //   }
      // }

      // Delete the file from database
      const deletedFile = await FolderAndFile.findByIdAndUpdate(
        itemId,
        { isDeleted: true },
        { new: true }
      );
      return res.status(200).json({
        status: true,
        message: "File deleted successfully",
        data: [deletedFile],
      });
    }

    // If it's a folder, recursively find and delete all its descendants
    const getAllDescendantIds = async (parentId) => {
      const children = await FolderAndFile.find({
        parent: parentId,
        userId,
        isDeleted: false,
      }).lean();
      let ids = children.map((child) => child._id);

      for (const child of children) {
        const nestedIds = await getAllDescendantIds(child._id);
        ids = ids.concat(nestedIds);
      }

      return ids;
    };

    const descendantIds = await getAllDescendantIds(itemId);

    // Get all items before deletion to return them
    const allItemsToDelete = await FolderAndFile.find({
      _id: { $in: [...descendantIds, itemId] },
      userId,
      isDeleted: false,
    });

    // Delete files from filesystem
    // for (const item of allItemsToDelete) {
    //   if (
    //     item.type === "file" &&
    //     item.content &&
    //     item.content.startsWith("/uploads/")
    //   ) {
    //     const filePath = path.join(__dirname, "..", item.content);
    //     if (fs.existsSync(filePath)) {
    //       fs.unlinkSync(filePath);
    //     }
    //   }
    // }

    // Delete the items from database
    await FolderAndFile.updateMany(
      {
        _id: { $in: [...descendantIds, itemId] },
        userId,
      },
      { isDeleted: true }
    );

    res.status(200).json({
      status: true,
      message: "Folder and all its contents deleted successfully",
      data: allItemsToDelete,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const editFolderAndFileName = async (req, res) => {
  try {
    const itemId = req.params.id;
    const userId = req.user._id;
    const { newName } = req.body;

    if (!newName || newName.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "New name is required",
      });
    }

    const item = await FolderAndFile.findOne({ _id: itemId, userId });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found or you don't have permission",
      });
    }

    item.name = newName;
    await item.save();

    res.status(200).json({
      success: true,
      message: `${item.type} renamed successfully`,
      data: item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message, // Fixed: was using err instead of error
    });
  }
};

const uploadImage = async (req, res) => {
  try {
    const { folderId } = req.body;

    console.log("req file", req.file);
    console.log("req body", req.body);

    const inputBuffer = fs.readFileSync(`uploads/${req.file.filename}`);

    const thumbUrl = await sharp(inputBuffer)
      .resize(100, 100)
      .toFile(`uploads/thumbnails/${req.file.filename}`);

    console.log(thumbUrl);

    const file = new FolderAndFile({
      name: req.file.filename,
      userId: req.user.id,
      type: "file",
      parent: folderId || null,
      content: `/uploads/${req.file.filename}`,
      thumbUrl: `/uploads/thumbnails/${req.file.filename}`,
    });

    await file.save();

    res.status(200).json({
      status: true,
      message: "Image uploaded successfully!",
      data: file,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const searchFoldersByName = async (req, res) => {
  try {
    const { searchTerm } = req.query;
    const regex = new RegExp(searchTerm, "i");
    const folders = await FolderAndFile.find({
      type: "folder",
      name: { $regex: regex },
      userId: req.user._id,
      isDeleted: false,
    });
    res.status(200).json({
      success: true,
      message: "Folders retrieved successfully",
      data: folders,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createFolder,
  createFile,
  getFoldersAndFiles,
  getFolder,
  deleteFolderAndFile,
  editFolderAndFileName,
  uploadImage,
  searchFoldersByName,
};
