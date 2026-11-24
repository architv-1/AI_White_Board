import { db, WhiteBoardData, projects } from './db/index.js';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  try {
    const projs = await db.select().from(projects);
    console.log('Existing projects:', projs);
    
    if (projs.length > 0) {
      const pId = projs[0].projectId;
      console.log('Testing insert with project_id:', pId);
      const res = await db.insert(WhiteBoardData).values({
        projectId: pId,
        elements: [{ type: 'rectangle', id: '1' }],
        appState: { zoom: 1 },
        files: {}
      }).onConflictDoUpdate({
        target: WhiteBoardData.projectId,
        set: {
          elements: [{ type: 'rectangle', id: '1' }],
          appState: { zoom: 1 },
          files: {},
          updatedAt: new Date()
        }
      }).returning();
      console.log('Success:', res);
    } else {
      console.log('No projects exist!');
    }
  } catch (err) {
    console.error('Insert error:', err);
  }
}

test();
