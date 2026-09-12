import db from "../config/db.js";

export async function getProfile(req,res){
    try {
        //The middleware already decoded the ID for us!
        const currentUserId = req.user.userId;
        console.log("user id: " + currentUserId);

        //Get the name from the database
        const [rows] = await db.execute(
            'SELECT name FROM user WHERE id = ?', 
            [currentUserId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "User not found" });
        }

        // 3. Send the name back
        res.json({ 
            success: true, 
            name: rows[0].name 
        });

    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
}