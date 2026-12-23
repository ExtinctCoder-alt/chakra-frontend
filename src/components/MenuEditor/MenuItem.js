import { useEffect, useId, useRef } from 'react'
import {
  Box,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  TextField
} from '@material-ui/core'
import { StyledTypographyPewterBlue } from '../../../styles/typography.module.css'
import DeleteIcon from '../../../public/assets/icons/delete.svg'
import EditIcon from '../../../public/assets/icons/edit.svg'
import SaveIcon from '@material-ui/icons/Save'
import { useStyles } from './index.module.css'
import IconControl from '../common/IconControl'

export const MenuItemDraggable = ({
  item,
  index,
  editedNode,
  setEditedNode,
  handleSave,
  handleEdit,
  handleDelete,
  editItem,
  takeFocus,
  handleIsHidden,
  selectedNode
}) => {
  const classes = useStyles()
  const fieldId = useId()
  const editing = item.title === editItem
  const editButton = useRef(null)

  // A renamed row is drawn again from scratch, which would drop the focus.
  useEffect(() => {
    if (takeFocus) editButton.current.focus()
  }, [takeFocus])

  return (
    <Box
      key={item.title}
      id={item.title}
      display='flex'
      flexDirection='row'
      justifyContent='space-between'
      style={{ marginBottom: '10px' }}
    >
      <Grid item xs={5}>
        {editing &&
        (selectedNode.subNode !== '' && selectedNode.subNode !== undefined
          ? item.title !== selectedNode.subNode
          : item.title !== selectedNode.node) ? (
          <FormControl variant='outlined' style={{ width: '80%' }}>
            <TextField
              className={classes.editField}
              id={`${fieldId}-title`}
              inputProps={{ 'aria-label': 'Title' }}
              variant='outlined'
              defaultValue={item.title}
              value={editedNode.title}
              onChange={e =>
                setEditedNode({ ...editedNode, title: e.target.value })
              }
            />
          </FormControl>
        ) : (
          <StyledTypographyPewterBlue>{item.title}</StyledTypographyPewterBlue>
        )}
      </Grid>
      <Grid item xs={5}>
        {editing ? (
          <FormControl variant='outlined' style={{ width: '95%' }}>
            <TextField
              className={classes.editField}
              id={`${fieldId}-link`}
              inputProps={{ 'aria-label': 'Link' }}
              variant='outlined'
              defaultValue={item.link}
              value={editedNode.link}
              onChange={e =>
                setEditedNode({ ...editedNode, link: e.target.value })
              }
            />
          </FormControl>
        ) : (
          <StyledTypographyPewterBlue>{item.link}</StyledTypographyPewterBlue>
        )}
      </Grid>

      <Grid item xs={1}>
        {/* One button for both, so it keeps the focus when Edit becomes Save. */}
        <IconControl
          ref={editButton}
          label={`${editing ? 'Save' : 'Edit'} ${item.title}`}
          onClick={() => (editing ? handleSave(index) : handleEdit(item.title))}
        >
          {editing ? <SaveIcon aria-hidden /> : <EditIcon aria-hidden />}
        </IconControl>
      </Grid>
      <Grid item xs={1}>
        {(selectedNode.subNode !== '' && selectedNode.subNode !== undefined
          ? item.title !== selectedNode.subNode
          : item.title !== selectedNode.node) && (
          <IconControl
            label={`Delete ${item.title}`}
            onClick={() => handleDelete(item.title)}
          >
            <DeleteIcon aria-hidden />
          </IconControl>
        )}
        {(selectedNode.isMainTabs || item.title === selectedNode.node) && (
          <FormControlLabel
            control={
              <Checkbox
                checked={item.hidden === 'True' ? true : false}
                onChange={handleIsHidden}
                name={item.title}
                color='primary'
              />
            }
            label='Hidden'
          />
        )}
      </Grid>
    </Box>
  )
}
